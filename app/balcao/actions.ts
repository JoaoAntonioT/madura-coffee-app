'use server'

import { supabaseAdmin as supabase } from '../../lib/supabaseAdmin'
import { revalidatePath } from 'next/cache'
import { after } from 'next/server'
import { membroAtual, membroComCargo } from '../../lib/auth'
import { AGUARDANDO_PAGAMENTO, PAGAMENTO_ONLINE } from '../../lib/pagamento'

const SEM_PERMISSAO = 'Sem permissão. Entre com uma conta autorizada.'

// Ação para Aba EQUIPE: cria a conta de acesso e liga o membro a ela
export async function cadastrarMembro(formData: FormData) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }

  const name = String(formData.get('name') || '').trim()
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const password = String(formData.get('password') || '')
  const role = String(formData.get('role') || '')
  if (!name || !email || password.length < 8) return { success: false, error: 'Preencha tudo. A senha precisa de 8 caracteres ou mais.' }

  const { data, error: authError } = await supabase.auth.admin.createUser({ email, password, email_confirm: true })
  if (authError) return { success: false, error: authError.message }

  const { error } = await supabase.from('team').insert([{ name, role, user_id: data.user.id }])
  if (error) {
    await supabase.auth.admin.deleteUser(data.user.id) // não deixa conta solta
    return { success: false, error: error.message }
  }

  revalidatePath('/balcao')
  return { success: true }
}

export async function meuPerfil() {
  return membroAtual()
}

export async function listarEquipe() {
  if (!(await membroAtual())) return []
  const { data } = await supabase.from('team').select('id, name')
  return data || []
}

// Ação para Aba CAIXA: Confirmar Pagamento Manual
export async function confirmarPagamento(orderId: string, tipoPagamento: 'dinheiro' | 'maquininha') {
  if (!(await membroComCargo('ADMIN', 'VENDEDOR'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { data: alterados, error } = await supabase
      .from('orders')
      .update({ 
        status: 'PAID', 
        payment_method: tipoPagamento
      })
      .eq('id', orderId)
      .in('status', AGUARDANDO_PAGAMENTO) // evita cobrar duas vezes
      .select('id')

    if (error) throw error
    if (!alterados?.length) return { success: false, error: 'Este pedido não está mais aguardando pagamento.' }
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

async function processarBaixaEstoque(orderId: string) {
  try {
    // 1. Busca os itens do pedido
    const { data: items } = await supabase
      .from('order_items')
      .select('quantity, product_id')
      .eq('order_id', orderId)

    if (!items) return

    // 2. Para cada item, busca a receita e calcula o que precisa dar baixa
    for (const item of items) {
      const { data: product } = await supabase
        .from('products')
        .select('recipe_ingredients')
        .eq('id', item.product_id)
        .single()

      if (product && product.recipe_ingredients) {
        for (const ingredient of product.recipe_ingredients) {
          const totalToSubtract = ingredient.quantity * item.quantity
          
          // Chama uma function no banco (RPC) para fazer a subtração atômica.
          // O usuário precisa criar a table 'inventory' e a function 'decrement_inventory'
          const { data: invItem } = await supabase.from('inventory').select('id, quantity, unit').eq('name', ingredient.name).single(); if (invItem) { let factor = 1; if (ingredient.unit === 'g' && invItem.unit === 'kg') factor = 0.001; else if (ingredient.unit === 'kg' && invItem.unit === 'g') factor = 1000; else if (ingredient.unit === 'ml' && invItem.unit === 'L') factor = 0.001; else if (ingredient.unit === 'L' && invItem.unit === 'ml') factor = 1000; const newQty = Number((Number(invItem.quantity) - totalToSubtract * factor).toFixed(4)); await supabase.from('inventory').update({ quantity: newQty }).eq('id', invItem.id); } else { await supabase.rpc('decrement_inventory', {
            ing_name: ingredient.name,
            amount: totalToSubtract
          }) }
        }
      }
    }
  } catch (error) {
    console.error('Erro na baixa de estoque:', error)
  }
}

// Ação para Aba PREPARO: Marcar como Pronto
export async function marcarPronto(orderId: string) {
  if (!(await membroComCargo('ADMIN', 'BARISTA'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase
    .from('orders')
    .update({ status: 'READY' })
    .eq('id', orderId)

  if (error) return { success: false, error: error.message }
  
  // Roda depois da resposta, sem travar a interface e sem ser interrompida na Vercel
  after(() => processarBaixaEstoque(orderId))

  return { success: true }
}

function normalizarParaMenorUnidade(qty: number, unit: string): { baseQty: number; baseUnit: 'g' | 'ml' | 'un' } {
  if (unit === 'kg') return { baseQty: Number((qty * 1000).toFixed(2)), baseUnit: 'g' }
  if (unit === 'g') return { baseQty: Number(qty.toFixed(2)), baseUnit: 'g' }
  if (unit === 'L') return { baseQty: Number((qty * 1000).toFixed(2)), baseUnit: 'ml' }
  if (unit === 'ml') return { baseQty: Number(qty.toFixed(2)), baseUnit: 'ml' }
  return { baseQty: Number(qty.toFixed(2)), baseUnit: 'un' }
}

export async function registrarEntradaEstoque(params: { name: string; packagesCount: number; packageSize: number; packageUnit: string; totalCost: number; purchaseDate: string }) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const cleanName = params.name.trim()
    if (!cleanName) throw new Error('Informe o nome do insumo.')
    const rawAdded = Number(params.packagesCount) * Number(params.packageSize)
    if (rawAdded <= 0) throw new Error('A quantidade adicionada deve ser maior que zero.')
    const { baseQty: addedQty, baseUnit } = normalizarParaMenorUnidade(rawAdded, params.packageUnit)

    const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
    const { data: existingList } = await supabase.from('inventory').select('*')
    const existingItem = existingList?.find(i => norm(i.name) === norm(cleanName))

    let inventoryId: string
    if (existingItem) {
      const currentNormalized = normalizarParaMenorUnidade(Number(existingItem.quantity) || 0, existingItem.unit)
      const newTotal = Number((currentNormalized.baseQty + addedQty).toFixed(2))
      const { error: upErr } = await supabase.from('inventory').update({ quantity: newTotal, unit: baseUnit, last_cost: params.totalCost, updated_at: new Date().toISOString() }).eq('id', existingItem.id)
      if (upErr) throw upErr
      inventoryId = existingItem.id
    } else {
      const { data: created, error: insErr } = await supabase.from('inventory').insert([{ name: cleanName, quantity: addedQty, unit: baseUnit, last_cost: params.totalCost, updated_at: new Date().toISOString() }]).select('id').single()
      if (insErr) throw insErr
      inventoryId = created.id
    }

    const { error: entryErr } = await supabase.from('inventory_entries').insert([{
      inventory_id: inventoryId,
      ingredient_name: existingItem ? existingItem.name : cleanName,
      packages_count: params.packagesCount,
      package_size: params.packageSize,
      package_unit: params.packageUnit,
      added_quantity_base: addedQty,
      base_unit: baseUnit,
      total_cost: params.totalCost,
      purchase_date: params.purchaseDate
    }])
    if (entryErr) console.error('Aviso ao salvar histórico de entrada:', entryErr)

    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function salvarInsumoEstoque(id: string | null, name: string, quantity: number, unit: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const normalized = normalizarParaMenorUnidade(Number(quantity) || 0, unit); quantity = normalized.baseQty; unit = normalized.baseUnit;
  try {
    if (id) {
      const { error } = await supabase.from('inventory').update({ name, quantity, unit }).eq('id', id)
      if (error) throw error
    } else {
      const { data: existingList } = await supabase.from('inventory').select('name'); const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); if (existingList?.some(i => norm(i.name) === norm(name))) throw new Error('Já existe um insumo cadastrado com este nome.');
      const { error } = await supabase.from('inventory').insert([{ name: name.trim(), quantity, unit }])
      if (error) {
        if (error.code === '23505') throw new Error('Já existe um insumo com este nome.')
        throw error
      }
    }
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function excluirInsumoEstoque(id: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { error } = await supabase.from('inventory').delete().eq('id', id)
    if (error) throw error
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function assumirPedido(orderId: string) {
  // Quem assume é quem está logado, e não um id enviado pelo navegador
  const membro = await membroComCargo('ADMIN', 'BARISTA')
  if (!membro) return { success: false, error: SEM_PERMISSAO }

  // 1. Verifica se alguém já assumiu antes de gravar (Evita concorrência)
  const { data: orderToCheck, error: checkError } = await supabase
    .from('orders')
    .select('assigned_to, status')
    .eq('id', orderId)
    .single()

  if (checkError) return { success: false, error: 'Erro ao verificar pedido.' }
  if (orderToCheck.assigned_to) return { success: false, error: 'Outro barista já assumiu este pedido!' }

  // 2. Atualiza o status para IN_PRODUCTION e vincula ao barista
  const { error } = await supabase
    .from('orders')
    .update({ 
      status: 'IN_PRODUCTION',
      assigned_to: membro.id 
    })
    .eq('id', orderId)

  if (error) return { success: false, error: error.message }
  
  revalidatePath('/balcao')
  return { success: true }
}

// Adicione no final do seu app/balcao/actions.ts

export async function atualizarReceitaProduto(productId: string, instructions: string, ingredients: any[]) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { error } = await supabase
      .from('products')
      .update({ 
        recipe_instructions: instructions,
        recipe_ingredients: ingredients // Salva a lista estruturada
      })
      .eq('id', productId)

    if (error) throw error
    
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    console.error('Erro ao atualizar receita:', error)
    return { success: false, error: error.message }
  }
}
export async function limparPedidosExpirados() {
  if (!(await membroComCargo('ADMIN', 'BARISTA', 'VENDEDOR'))) return
  try {
    
    const limiteExpiracao = new Date(Date.now() - 15 * 60 * 1000).toISOString()

    // Atualiza para EXPIRED pedidos que estão em CREATED, PENDING, AWAITING_PAYMENT ou AWAITING_MANUAL_PAYMENT e que foram criados há mais de 15 minutos
    const { error } = await supabase
      .from('orders')
      .update({ status: 'EXPIRED' })
      .in('status', ['CREATED', 'PENDING', 'AWAITING_PAYMENT', 'AWAITING_MANUAL_PAYMENT'])
      .lt('created_at', limiteExpiracao)

    if (error) throw error
  } catch (error) {
    console.error('Erro ao limpar pedidos expirados:', error)
  }
}

export async function cancelarPedido(orderId: string) {
  if (!(await membroComCargo('ADMIN', 'VENDEDOR'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'CANCELLED' })
      .eq('id', orderId)
      .in('status', [...AGUARDANDO_PAGAMENTO, 'PAID', 'IN_PRODUCTION', 'READY'])

    if (error) throw error
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function marcarComoEntregue(orderId: string) {
  if (!(await membroComCargo('ADMIN', 'BARISTA', 'VENDEDOR'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'DELIVERED' })
      .eq('id', orderId)

    if (error) throw error
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

import { MercadoPagoConfig, PaymentRefund } from 'mercadopago'

export async function reembolsarPedido(orderId: string, isPartial: boolean, amountToRefund?: number) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).single()
    if (!order) return { success: false, error: 'Pedido não encontrado' }

    if (order.status === 'REFUNDED') return { success: false, error: 'Este pedido já foi reembolsado.' }
    if (isPartial && !(Number(amountToRefund) > 0 && Number(amountToRefund) <= Number(order.total_amount))) {
      return { success: false, error: 'Valor de reembolso inválido.' }
    }

    // Se existe cobrança aprovada no Mercado Pago, o dinheiro volta por lá
    const { data: attempt, error: attemptError } = await supabase
      .from('payment_attempts')
      .select('provider_payment_id')
      .eq('order_id', orderId)
      .eq('status', 'APPROVED')
      .not('provider_payment_id', 'is', null)
      .limit(1)
      .maybeSingle()
    if (attemptError) throw attemptError

    if (attempt) {
      const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! })
      const refund = new PaymentRefund(client)
      const payment_id = attempt.provider_payment_id
      const requestOptions = { idempotencyKey: `estorno-${orderId}-${isPartial ? amountToRefund : 'total'}` }

      if (isPartial) await refund.create({ payment_id, body: { amount: Number(amountToRefund) }, requestOptions })
      else await refund.total({ payment_id, requestOptions })
    } else if (PAGAMENTO_ONLINE.includes(order.payment_method || '')) {
      return { success: false, error: 'Não achei uma cobrança aprovada para este pedido. Confira no Mercado Pago.' }
    } else if (!order.payment_method) {
      return { success: false, error: 'Este pedido nunca foi pago.' }
    }

    const { error: updateError } = await supabase.from('orders').update({ status: 'REFUNDED' }).eq('id', orderId)
    if (updateError) throw updateError
    
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    console.error('Erro no reembolso:', error)
    return { success: false, error: error.message || 'Falha ao estornar' }
  }
}

export async function reativarPedido(orderId: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  try {
    const { data: alterados, error } = await supabase
      .from('orders')
      .update({ status: 'PAID' })
      .eq('id', orderId)
      .in('status', ['CANCELLED', 'EXPIRED', 'DELIVERED']) // reembolsado não volta
      .select('id')
    if (error) throw error
    if (!alterados?.length) return { success: false, error: 'Este pedido não pode ser reativado.' }
    revalidatePath('/balcao')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// ==========================================
// CATEGORIAS & PRODUTOS (CARDÁPIO)
// ==========================================

export async function adicionarCategoria(name: string, sortOrder: number) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('categories').insert([{ name, sort_order: sortOrder }])
  if (error) return { success: false, error: error.message }
  revalidatePath('/balcao')
  return { success: true }
}

export async function editarCategoria(id: string, name: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('categories').update({ name }).eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/balcao')
  return { success: true }
}

export async function moverCategoria(id: string, currentOrder: number, direction: 'up' | 'down') {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const newOrder = direction === 'up' ? currentOrder - 1 : currentOrder + 1;
  const { data: swapCat } = await supabase.from('categories').select('*').eq('sort_order', newOrder).single();
  
  if (swapCat) {
    await supabase.from('categories').update({ sort_order: currentOrder }).eq('id', swapCat.id);
  }
  await supabase.from('categories').update({ sort_order: newOrder }).eq('id', id);
  revalidatePath('/balcao')
  return { success: true }
}

export async function excluirCategoria(id: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/balcao')
  return { success: true }
}

export async function salvarProduto(id: string | null, categoryId: string, name: string, description: string, price: number) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  if (id) {
    const { error } = await supabase.from('products').update({ category_id: categoryId, name, description, price }).eq('id', id)
    if (error) return { success: false, error: error.message }
  } else {
    const { error } = await supabase.from('products').insert([{ category_id: categoryId, name, description, price, is_available: true }])
    if (error) return { success: false, error: error.message }
  }
  revalidatePath('/balcao')
  return { success: true }
}

export async function toggleProdutoDisponivel(id: string, is_available: boolean) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('products').update({ is_available }).eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/balcao')
  return { success: true }
}

export async function excluirProduto(id: string) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/balcao')
  return { success: true }
}

// ==========================================
// CONFIGURAÇÕES GERAIS
// ==========================================

export async function atualizarMetodosPagamento(methods: {pix: boolean, credit_card: boolean, counter: boolean}) {
  if (!(await membroComCargo('ADMIN'))) return { success: false, error: SEM_PERMISSAO }
  const { error } = await supabase.from('settings').update({ value: methods }).eq('id', 'payment_methods')
  if (error) return { success: false, error: error.message }
  revalidatePath('/checkout')
  revalidatePath('/balcao')
  return { success: true }
}
