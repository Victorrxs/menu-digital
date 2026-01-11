import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import Skeleton from '../components/Skeleton';
import FloatingCart from '../components/FloatingCart';
import OrderHistory from '../components/OrderHistory';
import DynamicCategoryNav from '../components/DynamicCategoryNav';
import { toast } from 'sonner';
import { 
  checkTableAccess, 
  getSessionToken, 
  generateSessionToken,
  startTokenExpirationCheck 
} from '../lib/sessionSecurity';
import { useRestaurant } from '../contexts/RestaurantContext';
import { PlanBadge } from '../components/FeatureGate';

const MOCK_PRODUCTS = [
  { id: '1', name: 'Edamame Trufado', description: 'Vagens de soja cozidas no vapor, finalizadas com flor de sal e azeite trufado', price: '22.00', category: 'entrada', is_available: true, isPopular: true },
  { id: '2', name: 'Gyoza', description: 'Deliciosos dumplings fritos recheados', price: '24.00', category: 'entrada', is_available: true },
  { id: '3', name: 'O-Toro Nigiri', description: 'A parte mais nobre e gorda do atum azul. Derrete na boca. (2 unidades)', price: '48.00', category: 'sushi', is_available: true, isChefChoice: true },
  { id: '4', name: 'Sake Belly Sashimi', description: 'Barriga de salmão maçaricada com raspas de limão siciliano e azeite de trufas. (5 unidades)', price: '38.00', category: 'sushi', is_available: true, isPopular: true },
  { id: '5', name: 'Sashimi de Salmão', description: '8 fatias de salmão fresco', price: '58.00', category: 'sashimi', is_available: true },
  { id: '6', name: 'Sashimi Misto', description: 'Combinação de peixes frescos (12 fatias)', price: '78.00', category: 'sashimi', is_available: true },
  { id: '7', name: 'Sake Junmai Daiginjo', description: 'Sake premium super polido. Notas florais e frutadas. (Garrafa 300ml)', price: '120.00', category: 'bebida', is_available: true },
  { id: '8', name: 'Sapporo Premium', description: 'Cerveja japonesa leve e refrescante. (Long Neck)', price: '18.00', category: 'bebida', is_available: true },
];

type ViewType = 'menu' | 'orders';

export default function Menu() {
  const router = useRouter();
  const { can, restaurant } = useRestaurant(); // Feature Flagging
  const [tableNumber, setTableNumber] = useState<number | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [customProducts, setCustomProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [currentView, setCurrentView] = useState<ViewType>('menu');
  const [activeCategory, setActiveCategory] = useState<string>('entrada');
  const [showCartModal, setShowCartModal] = useState(false);
  const [showUpsellModal, setShowUpsellModal] = useState(false);
  const [showDessertUpsellModal, setShowDessertUpsellModal] = useState(false);
  const [billRequestedAt, setBillRequestedAt] = useState<string | null>(null);
  const [showWaiterModal, setShowWaiterModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activeWaiterCall, setActiveWaiterCall] = useState<{reason: string, time: string} | null>(null);
  const [sendingCountdown, setSendingCountdown] = useState<number | null>(null);
  const [showThankYouModal, setShowThankYouModal] = useState(false);
  
  // Modo Galera - Carrinho Compartilhado
  const [currentUser, setCurrentUser] = useState<{id: string, name: string, initials: string} | null>(null);
  const [tableUsers, setTableUsers] = useState<{id: string, name: string, initials: string, joinedAt: string}[]>([]);
  const [cartOwnership, setCartOwnership] = useState<Record<string, {userId: string, userName: string, addedAt: string}>>({});
  const [showPartialPayment, setShowPartialPayment] = useState(false);
  const [selectedItemsForPayment, setSelectedItemsForPayment] = useState<Record<string, number>>({});
  const [showNameModal, setShowNameModal] = useState(false);
  const [tempUserName, setTempUserName] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeCategoryInView, setActiveCategoryInView] = useState<string>('');
  const [itemAddedFeedback, setItemAddedFeedback] = useState<{productId: string, show: boolean}>({productId: '', show: false});
  const [isOnline, setIsOnline] = useState(true);
  const [pendingActions, setPendingActions] = useState<any[]>([]);

  // ✅ Otimização de Performance: Handlers Memoizados para evitar re-renders no ProductCard
  const handleAddToCart = useCallback((productId: string) => {
    if (!currentUser) return;

    // OPTIMISTIC UI: Atualizar imediatamente
    setCart(prev => {
      const current = prev[productId] || 0;
      return { ...prev, [productId]: current + 1 };
    });
    
    // Modo Galera: Registrar propriedade
    setCartOwnership(prev => ({
      ...prev,
      [productId]: { userId: currentUser.id, userName: currentUser.name, addedAt: new Date().toISOString() }
    }));

    // Feedback visual
    setItemAddedFeedback({ productId, show: true });
    setTimeout(() => setItemAddedFeedback({ productId: '', show: false }), 1000);

    // Feedback tátil (haptics)
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }

    // Se offline, adicionar à fila de sincronização
    if (!isOnline) {
      const action = {
        type: 'ADD_TO_CART', 
        productId, 
        userId: currentUser.id,
        timestamp: Date.now()
      };
      setPendingActions(prev => [...prev, action]);
      toast.info('🔄 Item adicionado. Será sincronizado quando conectar.', {duration: 2000});
    } else {
      toast.success('Item adicionado ao carrinho');
    }

    // Disparar evento para sincronização
    if (tableNumber) {
      window.dispatchEvent(new Event('storage'));
    }
  }, [currentUser, isOnline, tableNumber]);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCart(prev => {
      const current = prev[productId] || 0;
      if (current <= 1) {
        const newCart = { ...prev };
        delete newCart[productId];
        return newCart;
      }
      return { ...prev, [productId]: current - 1 };
    });
  }, []);

  useEffect(() => {
    if (router.isReady) {
      const mesa = router.query.mesa ? Number(router.query.mesa) : null;
      if (!mesa || mesa < 1 || mesa > 5) {
        toast.error('Mesa inválida. Redirecionando...');
        setTimeout(() => router.push('/'), 2000);
        return;
      }
      
      // SEGURANÇA: Verificar token de acesso
      const tokenFromUrl = router.query.token as string;
      const accessCheck = checkTableAccess(String(mesa), tokenFromUrl);
      
      if (!accessCheck.authorized) {
        toast.error(`🔒 ${accessCheck.message || 'Acesso não autorizado'}`);
        setTimeout(() => router.push('/'), 3000);
        return;
      }
      
      // Se token válido mas não está salvo, salvar
      if (tokenFromUrl) {
        const existing = getSessionToken(String(mesa));
        if (!existing) {
          generateSessionToken(String(mesa));
        }
      }
      
      setTableNumber(mesa);
      
      // SEGURANÇA: Monitorar expiração do token
      const cleanupTokenCheck = startTokenExpirationCheck(String(mesa), () => {
        toast.error('🔒 Sessão expirada. Redirecionando...');
        setTimeout(() => router.push('/'), 2000);
      });
      
      // Modo Galera: Identificar ou criar usuário
      let user = JSON.parse(localStorage.getItem(`user_${mesa}`) || 'null');
      if (!user) {
        // Mostrar modal elegante para coletar nome
        setShowNameModal(true);
        return;
      }
      setCurrentUser(user);
      
      // Adicionar usuário à lista da mesa
      const users = JSON.parse(localStorage.getItem(`mesa_${mesa}_users`) || '[]');
      if (!users.find((u: any) => u.id === user.id)) {
        users.push(user);
        localStorage.setItem(`mesa_${mesa}_users`, JSON.stringify(users));
        window.dispatchEvent(new Event('storage'));
      }
      setTableUsers(users);
      
      const savedCart = localStorage.getItem(`mesa_${mesa}_cart`);
      const savedOrders = localStorage.getItem(`mesa_${mesa}_orders`);
      const savedOwnership = localStorage.getItem(`mesa_${mesa}_cart_ownership`);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedOwnership) setCartOwnership(JSON.parse(savedOwnership));
      const billKey = localStorage.getItem(`mesa_${mesa}_bill_request`);
      if (billKey) setBillRequestedAt(billKey);
      
      const waiterCall = localStorage.getItem(`mesa_${mesa}_waiter_call`);
      if (waiterCall) {
        try { setActiveWaiterCall(JSON.parse(waiterCall)); } catch {}
      }
    }
  }, [router.isReady, router.query.mesa]);

  // Listen for resolution of waiter call from kitchen
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (!tableNumber) return;
      if (e.key === `mesa_${tableNumber}_waiter_call`) {
        if (!e.newValue) {
          setActiveWaiterCall(null);
          toast.success('Seu chamado foi atendido!');
        } else {
          try { setActiveWaiterCall(JSON.parse(e.newValue)); } catch {}
        }
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [tableNumber]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem(`mesa_${tableNumber}_cart`, JSON.stringify(cart));
      localStorage.setItem(`mesa_${tableNumber}_cart_ownership`, JSON.stringify(cartOwnership));
    }
  }, [cart, cartOwnership, tableNumber]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (!tableNumber) return;
      
      if (e.key === `mesa_${tableNumber}_orders`) {
        if (e.newValue) {
          setOrders(JSON.parse(e.newValue));
          toast.success('Status do pedido atualizado!');
        } else {
          setOrders([]);
        }
      }
      
      // Modo Galera: Sincronizar carrinho compartilhado
      if (e.key === `mesa_${tableNumber}_cart`) {
        if (e.newValue) {
          const newCart = JSON.parse(e.newValue);
          setCart(newCart);
        } else {
          setCart({});
        }
      }
      
      if (e.key === `mesa_${tableNumber}_cart_ownership`) {
        if (e.newValue) {
          setCartOwnership(JSON.parse(e.newValue));
        } else {
          setCartOwnership({});
        }
      }
      
      // Sincronizar lista de usuários na mesa
      if (e.key === `mesa_${tableNumber}_users`) {
        if (e.newValue) {
          setTableUsers(JSON.parse(e.newValue));
        } else {
          setTableUsers([]);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [tableNumber]);

  // Escutar pedido de conta
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (!tableNumber) return;
      if (e.key === `mesa_${tableNumber}_bill_request`) {
        setBillRequestedAt(e.newValue || null);
        if (e.newValue) {
          toast.success('Conta solicitada. Aguardando atendimento.');
        }
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [tableNumber]);

  // Scroll Spy & Glassmorphism Effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      
      // Detectar categoria visível
      const categoryElements = document.querySelectorAll('[data-category]');
      let currentCategory = '';
      
      categoryElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 150 && rect.bottom >= 150) {
          currentCategory = el.getAttribute('data-category') || '';
        }
      });
      
      if (currentCategory) {
        setActiveCategoryInView(currentCategory);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Monitor de conexão (Optimistic UI)
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('✅ Conexão restabelecida!');
      // Processar ações pendentes
      if (pendingActions.length > 0) {
        toast.info(`Sincronizando ${pendingActions.length} ações...`);
        // Aqui você enviaria para o servidor
        setPendingActions([]);
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('⚠️ Sem conexão. Trabalhando offline...');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pendingActions]);

  // Listen for session reset (Table Closed by Kitchen)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (!tableNumber) return;
      if (e.key === `mesa_${tableNumber}_reset_signal`) {
        // Reset local state
        setOrders([]);
        setCart({});
        setBillRequestedAt(null);
        setActiveWaiterCall(null);
        setShowCartModal(false);
        setShowWaiterModal(false);
        setShowPaymentModal(false);
        setCurrentView('menu');
        
        // Show thank you modal
        setShowThankYouModal(true);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [tableNumber]);

  // Countdown automático para enviar pedido
  useEffect(() => {
    if (sendingCountdown === null) return;
    
    if (sendingCountdown === 0) {
      // Confirmar pedido automaticamente
      const allProducts = [...products, ...customProducts];
      const orderItems = Object.entries(cart).map(([productId, quantity]) => {
        const product = allProducts.find(p => p.id === productId);
        return product ? { 
          productId, 
          quantity, 
          price: product.price, 
          name: product.name,
          product: { name: product.name, price: product.price }
        } : null;
      }).filter(Boolean);

      const total = orderItems.reduce((sum: number, item: any) => {
        return sum + (parseFloat(item.price) * item.quantity);
      }, 0).toFixed(2);

      const newOrder = {
        id: `order_${Date.now()}`,
        tableId: tableNumber,
        status: 'pendente',
        created_at: new Date().toISOString(),
        total: total,
        items: orderItems
      };

      const updatedOrders = [newOrder, ...orders];
      setOrders(updatedOrders);
      localStorage.setItem(`mesa_${tableNumber}_orders`, JSON.stringify(updatedOrders));
      
      const kitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
      kitchenOrders.push(newOrder);
      localStorage.setItem('kitchen_orders', JSON.stringify(kitchenOrders));
      window.dispatchEvent(new Event('storage'));

      toast.success('Pedido enviado para a cozinha!');
      setCart({});
      setShowCartModal(false);
      setShowUpsellModal(false);
      setCurrentView('orders');
      setSendingCountdown(null);
      return;
    }
    
    const timer = setTimeout(() => {
      setSendingCountdown(sendingCountdown - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [sendingCountdown, cart, tableNumber, orders, products, customProducts]);

  const requestBill = () => {
    if (!tableNumber) return;
    if (billRequestedAt) return; // já solicitado
    
    // ✅ FEATURE FLAG: Upsell de Sobremesa apenas em PRO+
    if (can('upsell_logic')) {
      // Verificar se pediu prato principal
      const hasMainDish = orders.some(order =>
        order.items.some((item: any) => {
          const product = combinedProducts.find(p => p.id === item.productId);
          return product && ['sushi', 'sashimi', 'hot', 'temaki', 'yakisoba', 'entrada'].includes(product.category);
        })
      );
      
      // Verificar se JÁ pediu sobremesa
      const hasDessert = orders.some(order =>
        order.items.some((item: any) => {
          const product = combinedProducts.find(p => p.id === item.productId);
          return product?.category === 'sobremesa';
        })
      );
      
      // Se tem prato principal E não pediu sobremesa, ofertar
      if (hasMainDish && !hasDessert) {
        setShowDessertUpsellModal(true);
        return; // Não pede conta ainda
      }
    }
    
    // Prosseguir com pedido de conta
    const ts = new Date().toISOString();
    localStorage.setItem(`mesa_${tableNumber}_bill_request`, ts);
    window.dispatchEvent(new Event('storage'));
    setBillRequestedAt(ts);
    toast.success('Pedido de conta enviado para a cozinha.');
  };

  // Carrega produtos (API ou mock) + customizados
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    axios.get(apiUrl + '/products')
      .then(res => {
        setProducts(res.data);
      })
      .catch(() => {
        console.log('Backend não disponível, usando dados mockados');
        setProducts(MOCK_PRODUCTS);
      })
      .finally(() => {
        // Carregar customizados
        const stored = localStorage.getItem('custom_products');
        if (stored) {
          try { setCustomProducts(JSON.parse(stored)); } catch { setCustomProducts([]); }
        }
        setLoading(false);
      });
  }, []);

  // Listener para alterações nos produtos customizados
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === 'custom_products') {
        try {
          const list = JSON.parse(e.newValue || '[]');
          setCustomProducts(list);
        } catch {
          setCustomProducts([]);
        }
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const handleCallWaiter = (reason: string) => {
    if (!tableNumber) return;
    
    const callData = { reason, time: new Date().toISOString() };
    setActiveWaiterCall(callData);
    localStorage.setItem(`mesa_${tableNumber}_waiter_call`, JSON.stringify(callData));
    
    toast.success(`Garçom chamado: ${reason}`);
    setShowWaiterModal(false);
    
    const notifications = JSON.parse(localStorage.getItem('waiter_notifications') || '[]');
    notifications.push({
      id: Date.now(),
      table: tableNumber,
      reason: reason,
      time: callData.time,
      status: 'pending'
    });
    localStorage.setItem('waiter_notifications', JSON.stringify(notifications));
    window.dispatchEvent(new Event('storage'));
  };

  const cancelWaiterCall = () => {
    if (!tableNumber) return;
    setActiveWaiterCall(null);
    localStorage.removeItem(`mesa_${tableNumber}_waiter_call`);
    
    // Also update the notification list to 'canceled' if possible, or just let the kitchen see it's gone
    // For simplicity, we just clear the client state. The kitchen might still see it until they click 'resolve', 
    // or we can try to find and remove it.
    const notifications = JSON.parse(localStorage.getItem('waiter_notifications') || '[]');
    // Mark latest for this table as canceled
    const updated = notifications.map((n: any) => 
      (n.table === tableNumber && n.status === 'pending') ? { ...n, status: 'canceled' } : n
    );
    localStorage.setItem('waiter_notifications', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));

    toast.info('Chamado cancelado.');
    setShowWaiterModal(false);
  };

  const handlePayment = (method: string) => {
    if (!tableNumber) return;
    toast.success(`Pagamento solicitado (${method}). Aguarde o garçom.`);
    setShowPaymentModal(false);
    
    const ts = new Date().toISOString();
    localStorage.setItem(`mesa_${tableNumber}_bill_request`, ts);
    localStorage.setItem(`mesa_${tableNumber}_payment_method`, method);
    window.dispatchEvent(new Event('storage'));
    setBillRequestedAt(ts);
  };

  const handleConfirmName = () => {
    if (!tempUserName.trim()) {
      toast.error('Por favor, digite seu nome!');
      return;
    }
    
    const userName = tempUserName.trim();
    const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const user = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: userName,
      initials: initials,
      joinedAt: new Date().toISOString()
    };
    
    if (tableNumber) {
      localStorage.setItem(`user_${tableNumber}`, JSON.stringify(user));
      setCurrentUser(user);
      
      // Adicionar usuário à lista da mesa
      const users = JSON.parse(localStorage.getItem(`mesa_${tableNumber}_users`) || '[]');
      users.push(user);
      localStorage.setItem(`mesa_${tableNumber}_users`, JSON.stringify(users));
      setTableUsers(users);
      window.dispatchEvent(new Event('storage'));
      
      // Carregar dados salvos
      const savedCart = localStorage.getItem(`mesa_${tableNumber}_cart`);
      const savedOrders = localStorage.getItem(`mesa_${tableNumber}_orders`);
      const savedOwnership = localStorage.getItem(`mesa_${tableNumber}_cart_ownership`);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedOwnership) setCartOwnership(JSON.parse(savedOwnership));
      
      const billKey = localStorage.getItem(`mesa_${tableNumber}_bill_request`);
      if (billKey) setBillRequestedAt(billKey);
    }
    
    setShowNameModal(false);
    setTempUserName('');
    toast.success(`🎌 Bem-vindo(a), ${userName}!`);
  };




  // Combina produtos base + customizados
  const combinedProducts = [...products, ...customProducts];

  const cartCount = Object.values(cart).reduce((acc, qty) => acc + qty, 0);
  const cartTotal = Object.entries(cart).reduce((acc, [productId, qty]) => {
    const product = combinedProducts.find(p => p.id === productId);
    return product ? acc + (parseFloat(product.price) * qty) : acc;
  }, 0).toFixed(2);

  const handleOpenCartModal = () => {
    if (cartCount === 0) return;
    setShowCartModal(true);
  };

  const handleSendOrder = () => {
    // FEATURE FLAG: Upsell inteligente apenas em PRO+
    if (can('upsell_logic')) {
      // Verifica se há bebida no carrinho atual
      const hasBeverageInCart = Object.keys(cart).some(productId => {
        const product = combinedProducts.find(p => p.id === productId);
        return product?.category === 'bebida';
      });

      // Verifica se já pediu bebida em algum pedido anterior
      const hasOrderedBeverageBefore = orders.some(order => 
        order.items.some((item: any) => {
          const product = combinedProducts.find(p => p.id === item.productId);
          return product?.category === 'bebida';
        })
      );

      // Se não tem bebida no carrinho E nunca pediu bebida antes, mostra o modal
      if (!hasBeverageInCart && !hasOrderedBeverageBefore) {
        setShowCartModal(false);
        setShowUpsellModal(true);
        return;
      }
    }

    // Caso contrário (ou plano STARTER), inicia o countdown direto
    setSendingCountdown(5);
  };

  const cancelSendOrder = () => {
    setSendingCountdown(null);
  };

  const confirmOrder = () => {
    const orderItems = Object.entries(cart).map(([productId, quantity]) => {
      const product = combinedProducts.find(p => p.id === productId);
      return product ? { 
        productId, 
        quantity, 
        price: product.price, 
        name: product.name,
        product: { name: product.name, price: product.price }
      } : null;
    }).filter(Boolean);

    const newOrder = {
      id: `order_${Date.now()}`,
      tableId: tableNumber,
      status: 'pendente',
      created_at: new Date().toISOString(),
      total: cartTotal,
      items: orderItems
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem(`mesa_${tableNumber}_orders`, JSON.stringify(updatedOrders));
    
    const kitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
    kitchenOrders.push(newOrder);
    localStorage.setItem('kitchen_orders', JSON.stringify(kitchenOrders));
    window.dispatchEvent(new Event('storage'));

    toast.success('Pedido enviado para a cozinha!');
    setCart({});
    setShowCartModal(false);
    setShowUpsellModal(false);
    setCurrentView('orders');
  };


  const cancelBillRequest = () => {
    if (!tableNumber) return;
    
    if (billRequestedAt) {
      localStorage.removeItem(`mesa_${tableNumber}_bill_request`);
      setBillRequestedAt(null);
      window.dispatchEvent(new Event('storage'));
      toast.info('Você pode continuar pedindo! 🍽️');
    }
    
    setCurrentView('menu');
  };

  const handleCancelItem = (orderId: string, itemIndex: number) => {
    if (!tableNumber) return;
    
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        const newItems = [...order.items];
        newItems.splice(itemIndex, 1);
        
        if (newItems.length === 0) return null; // Remove order if empty
        
        const newTotal = newItems.reduce((acc, item) => acc + (parseFloat(item.price) * item.quantity), 0).toFixed(2);
        return { ...order, items: newItems, total: newTotal };
      }
      return order;
    }).filter(Boolean);
    
    setOrders(updatedOrders);
    localStorage.setItem(`mesa_${tableNumber}_orders`, JSON.stringify(updatedOrders));
    
    // Update kitchen orders (simplified: just replace if found)
    const kitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
    const updatedKitchen = kitchenOrders.map((o: any) => {
      if (o.id === orderId) {
        const newItems = [...o.items];
        newItems.splice(itemIndex, 1);
        if (newItems.length === 0) return null;
        const newTotal = newItems.reduce((acc: number, item: any) => acc + (parseFloat(item.price) * item.quantity), 0).toFixed(2);
        return { ...o, items: newItems, total: newTotal };
      }
      return o;
    }).filter(Boolean);
    localStorage.setItem('kitchen_orders', JSON.stringify(updatedKitchen));
    
    window.dispatchEvent(new Event('storage'));
    toast.success('Item cancelado.');
  };

  const handleOrderProblem = (orderId: string) => {
    handleCallWaiter(`Problema com Pedido #${orderId.substring(0,6)}`);
  };

  const handleSuggestDessert = () => {
    setCurrentView('menu');
    setActiveCategory('sobremesa');
    toast.success('🍰 Confira nossas deliciosas sobremesas!');
  };

  // Categorias dinâmicas preservando ordem padrão
  const baseOrder = [
    'Entradas Frias',
    'Entradas Quentes',
    'Sashimi',
    'Niguiri & Jow',
    'Temakis',
    'Rolls / Makis',
    'Especiais da Casa',
    'Combinados & Barcas',
    'Cozinha Quente',
    'Vegetariano / Vegano',
    'Menu Kids',
    'Bebidas Não Alcoólicas',
    'Cervejas & Sakes',
    'Sobremesas'
  ];
  
  // Normaliza categorias dos produtos para Title Case se necessário, para garantir match
  const normalize = (s: string) => {
    if (!s) return '';
    // Tenta encontrar match insensível a case na lista base
    const match = baseOrder.find(b => b.toLowerCase() === s.toLowerCase());
    return match || s;
  };

  const foundCategories = Array.from(new Set(combinedProducts.map(p => normalize(p.category)).filter(Boolean)));
  
  // Ordena baseado na lista fixa, mas inclui categorias extras no final se houver
  const ordered = [
    ...baseOrder.filter(c => foundCategories.includes(c)), 
    ...foundCategories.filter(c => !baseOrder.includes(c))
  ];

  const categories = ordered.map(cat => {
    const emojiMap: Record<string,string> = { 
      'Entradas Frias': '🥗',
      'Entradas Quentes': '🥟',
      'Sashimi': '🐟',
      'Niguiri & Jow': '🍣',
      'Temakis': '🍙',
      'Rolls / Makis': '🍥',
      'Especiais da Casa': '⭐',
      'Combinados & Barcas': '🍱',
      'Cozinha Quente': '🍜',
      'Vegetariano / Vegano': '🥬',
      'Menu Kids': '👶',
      'Bebidas Não Alcoólicas': '🥤',
      'Cervejas & Sakes': '🍺',
      'Sobremesas': '🍨'
    };
    // Fallback para categorias antigas ou desconhecidas
    const oldMap: Record<string,string> = { entrada:'🥗', sushi:'🍣', sashimi:'🐟', bebida:'🥤', sobremesa:'🍨' };
    
    return { id: cat, label: `${emojiMap[cat] || oldMap[cat.toLowerCase()] || '🍽️'} ${cat}` };
  });

  // Ajusta categoria ativa se não existir mais
  useEffect(() => {
    // Se a categoria ativa não está na lista de categorias visíveis
    if (!categories.find(c => c.id === activeCategory)) {
      if (categories.length > 0) {
        setActiveCategory(categories[0].id);
      }
    }
  }, [categories, activeCategory]);

  const filteredProducts = combinedProducts.filter(p => normalize(p.category) === activeCategory);

  if (!tableNumber) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="mobile-optimized" style={{ minHeight: '100vh', paddingBottom: '120px' }}>
      {/* Indicador de Status de Conexão - apenas PRO+ */}
      {can('offline_mode') && !isOnline && (
        <div style={{
          position: 'fixed',
          top: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10000,
          background: 'rgba(255, 165, 0, 0.95)',
          color: '#000',
          padding: '8px 16px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontWeight: 'bold',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 12px rgba(255, 165, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{animation: 'pulse 1.5s infinite'}}>⚠️</span>
          Modo Offline {pendingActions.length > 0 && `(${pendingActions.length} pendente${pendingActions.length > 1 ? 's' : ''})`}
        </div>
      )}
      
      <div className="app-header" style={{
        background: isScrolled 
          ? 'rgba(26, 26, 26, 0.8)' 
          : 'rgba(26, 26, 26, 0.95)',
        backdropFilter: isScrolled ? 'blur(12px) saturate(180%)' : 'none',
        borderBottom: isScrolled ? '1px solid rgba(212, 175, 55, 0.2)' : '1px solid transparent',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isScrolled ? '0 4px 20px rgba(0, 0, 0, 0.5)' : 'none'
      }}>
        <div className="container header-inner">
          <div className="brand-section">
            <div className="brand-mark">🏮 SAKURA</div>
            <div className="brand-subtitle">Dining Experience</div>
          </div>
          <div className="table-badge">
            <span className="table-icon">🍽️</span>
            <span>Mesa {tableNumber}</span>
            {tableUsers.length > 1 && (
              <span style={{ marginLeft: '8px', fontSize: '0.75rem', background: '#D4AF37', color: '#000', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                {tableUsers.length} 👥
              </span>
            )}
            <div style={{ marginLeft: '10px' }}>
              <PlanBadge />
            </div>
          </div>
          {can('waiter_notifications') && (
            <button 
              className={`waiter-call-btn ${activeWaiterCall ? 'active pulse-animation' : ''}`}
              onClick={() => setShowWaiterModal(true)}
              title="Chamar Garçom"
            >
              {activeWaiterCall ? '✋' : '🙋‍♂️'}
            </button>
          )}
        </div>
      </div>
      
      <div className="container" style={{ marginTop: '16px' }}>
        <nav className="nav-pills mobile-nav">
          <button 
            className={currentView === 'menu' ? 'active' : ''} 
            onClick={() => setCurrentView('menu')}
          >
            <span className="nav-icon">🍽️</span>
            <span className="nav-label">Cardápio</span>
          </button>
          <button 
            className={currentView === 'orders' ? 'active' : ''} 
            onClick={() => setCurrentView('orders')}
          >
            <span className="nav-icon">📋</span>
            <span className="nav-label">Pedidos {orders.length > 0 && `(${orders.length})`}</span>
          </button>
        </nav>

        {currentView === 'menu' ? (
          <>
            <div className="page-header-mobile">
              <h2>Cardápio</h2>
              <p className="subtitle">Selecione seus pratos favoritos</p>
            </div>
            
            {/* ✅ CATEGORIAS DINÂMICAS - Oculta categorias vazias */}
            <div className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-md py-2 -mx-4 px-4 shadow-lg border-b border-white/5 transition-all duration-300">
              <DynamicCategoryNav
                products={combinedProducts}
                activeCategory={activeCategory}
                onCategoryClick={setActiveCategory}
                activeCategoryInView={activeCategoryInView}
              />
            </div>
            
            {loading ? (
              <div className="product-list">
                {[...Array(6)].map((_, i) => <Skeleton key={i} />)}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Nenhum produto disponível nesta categoria.</p>
              </div>
            ) : (
              <div 
                className="product-list animate-slide-up" 
                data-category={activeCategory}
                style={{
                  scrollMarginTop: '150px'
                }}
              >
                {filteredProducts.map(p => (
                  <ProductCard 
                    key={p.id} 
                    product={p} 
                    cartQuantity={cart[p.id] || 0}
                    onAdd={handleAddToCart}
                    onRemove={handleRemoveFromCart}
                    showFeedback={itemAddedFeedback.productId === p.id && itemAddedFeedback.show}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <OrderHistory 
            orders={orders} 
            billRequestedAt={billRequestedAt} 
            onRequestBill={() => setShowPaymentModal(true)} 
            onCancelBill={cancelBillRequest}
            onCancelItem={can('waiter_notifications') ? handleCancelItem : undefined}
            onReportProblem={can('waiter_notifications') ? handleOrderProblem : undefined}
            onSuggestDessert={can('upsell_logic') ? handleSuggestDessert : undefined}
            isStarterPlan={!can('kds_enabled')}
          />
        )}
        
        <FloatingCart itemCount={cartCount} total={cartTotal} onClick={handleOpenCartModal} />
      </div>

      {showCartModal && (
        <div 
          className="modal-overlay" 
          onClick={() => setShowCartModal(false)}
          style={{
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              top: '10%',
              maxWidth: '100%',
              margin: 0,
              borderRadius: '24px 24px 0 0',
              animation: 'slideUpDrawer 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 -4px 32px rgba(0, 0, 0, 0.5)',
              maxHeight: '90vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div 
              className="modal-header" 
              style={{
                position: 'relative',
                borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
                paddingTop: '24px'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '8px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '40px',
                height: '4px',
                background: 'rgba(255, 255, 255, 0.3)',
                borderRadius: '2px'
              }} />
              <h3>Revisar Pedido</h3>
              <button className="modal-close" onClick={() => setShowCartModal(false)}>✕</button>
            </div>
            <div className="modal-body" style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden'
            }}>
              {Object.keys(cart).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🛒</div>
                  <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Carrinho vazio</p>
                  <p style={{ fontSize: '0.9rem' }}>Adicione itens do cardápio para começar</p>
                </div>
              ) : (
                <>
                  {Object.entries(cart).map(([productId, quantity]) => {
                    const product = combinedProducts.find(p => p.id === productId);
                    if (!product) return null;
                    const owner = cartOwnership[productId];
                    return (
                      <div key={productId} className="cart-item">
                        <div style={{ flex: 1 }}>
                          <strong style={{ display: 'block', marginBottom: '4px', fontSize: '1rem' }}>{product.name}</strong>
                          {owner && owner.userId !== currentUser?.id && (
                            <div style={{ fontSize: '0.75rem', color: '#D4AF37', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span style={{ background: '#D4AF37', color: '#000', borderRadius: '50%', width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                {owner.userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </span>
                              <span>por {owner.userName}</span>
                            </div>
                          )}
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                            R$ {product.price} cada
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <div className="stepper">
                            <button onClick={() => handleRemoveFromCart(productId)}>−</button>
                            <span>{quantity}</span>
                            <button onClick={() => handleAddToCart(productId)}>+</button>
                          </div>
                          <div style={{ fontWeight: '700', color: '#D4AF37', minWidth: '70px', textAlign: 'right', fontSize: '1.05rem' }}>
                            R$ {(parseFloat(product.price) * quantity).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ borderTop: '1px solid var(--bg-elevated)', paddingTop: '16px', marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '700' }}>
                      <span>Total</span>
                      <span style={{ color: '#D4AF37' }}>R$ {cartTotal}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowCartModal(false)}>
                Voltar ao Cardápio
              </button>
              {Object.keys(cart).length > 0 && (
                sendingCountdown !== null ? (
                  <button className="btn-countdown" onClick={cancelSendOrder}>
                    <span className="countdown-text">Toque para Cancelar ({sendingCountdown}s)</span>
                    <div className="progress-bar" style={{ width: `${(sendingCountdown / 5) * 100}%` }}></div>
                  </button>
                ) : (
                  <button className="btn-primary" onClick={handleSendOrder}>
                    Enviar para Cozinha
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {showUpsellModal && (
        <div className="modal-overlay" onClick={() => setShowUpsellModal(false)}>
          <div className="modal-content upsell-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ color: '#C62828' }}>🍶 Deseja algo para beber?</h3>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '20px' }}>
                Muitos clientes gostam de acompanhar com uma <strong style={{ color: '#D4AF37' }}>Sapporo Gelada</strong> ou um <strong style={{ color: '#D4AF37' }}>Sake Premium</strong>
              </p>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                {products.filter(p => p.category === 'bebida').slice(0, 2).map(beverage => (
                  <div key={beverage.id} className="upsell-item" onClick={() => {
                    handleAddToCart(beverage.id);
                    setShowUpsellModal(false);
                    setShowCartModal(true);
                  }}>
                    <span>{beverage.name}</span>
                    <span style={{ color: '#D4AF37' }}>R$ {beverage.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={confirmOrder}>
                Não, obrigado
              </button>
              <button className="btn-primary" onClick={() => {
                setShowUpsellModal(false);
                setCurrentView('menu');
                setActiveCategory('bebida');
              }}>
                Ver Bebidas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ MODAL DE UPSELL DE SOBREMESA - Apenas PRO+ */}
      {showDessertUpsellModal && (
        <div className="modal-overlay" onClick={() => setShowDessertUpsellModal(false)}>
          <div className="modal-content upsell-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ color: '#D4AF37' }}>🍰 Que tal finalizar com uma sobremesa?</h3>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '20px' }}>
                Experimente nosso <strong style={{ color: '#D4AF37' }}>Mochi Assortido</strong> ou <strong style={{ color: '#D4AF37' }}>Dorayaki</strong> para fechar com chave de ouro! 🏮
              </p>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                {products.filter(p => p.category === 'sobremesa').slice(0, 2).map(dessert => (
                  <div key={dessert.id} className="upsell-item" onClick={() => {
                    handleAddToCart(dessert.id);
                    setShowDessertUpsellModal(false);
                    toast.success(`${dessert.name} adicionado!`);
                  }}>
                    <span>{dessert.name}</span>
                    <span style={{ color: '#D4AF37' }}>R$ {dessert.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => {
                setShowDessertUpsellModal(false);
                // Prosseguir com pedido de conta
                const ts = new Date().toISOString();
                localStorage.setItem(`mesa_${tableNumber}_bill_request`, ts);
                window.dispatchEvent(new Event('storage'));
                setBillRequestedAt(ts);
                toast.success('Pedido de conta enviado!');
              }}>
                Não, só a conta
              </button>
              <button className="btn-primary" onClick={() => {
                setShowDessertUpsellModal(false);
                setCurrentView('menu');
                setActiveCategory('sobremesa');
              }}>
                Ver Sobremesas
              </button>
            </div>
          </div>
        </div>
      )}

      {showWaiterModal && (
        <div className="modal-overlay" onClick={() => setShowWaiterModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Chamar Garçom</h3>
              <button className="modal-close" onClick={() => setShowWaiterModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              {activeWaiterCall ? (
                <div style={{ background: 'rgba(212, 175, 55, 0.1)', border: '1px solid var(--primary-gold)', borderRadius: '12px', padding: '16px', marginBottom: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✋</div>
                  <h4 style={{ color: 'var(--primary-gold)', marginBottom: '4px' }}>Chamado em Andamento</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    O garçom já foi notificado sobre: <strong>{activeWaiterCall.reason}</strong>
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Aguarde um momento.
                  </p>
                  <button 
                    className="btn-secondary" 
                    onClick={cancelWaiterCall}
                    style={{ marginTop: '16px', width: '100%', borderColor: '#ef4444', color: '#ef4444' }}
                  >
                    Cancelar Chamado
                  </button>
                </div>
              ) : (
                <p style={{ marginBottom: '16px' }}>Selecione o motivo da chamada:</p>
              )}
              
              {!activeWaiterCall && (
                <>
                  <button className="btn-primary" onClick={() => handleCallWaiter('Atendimento')} style={{ width: '100%', marginBottom: '12px' }}>
                    🙋‍♂️ Chamar Garçom
                  </button>
                  <button className="btn-primary" onClick={() => handleCallWaiter('Guardanapos')} style={{ width: '100%', marginBottom: '12px' }}>
                    🧻 Guardanapos
                  </button>
                  <button className="btn-primary" onClick={() => handleCallWaiter('Talheres')} style={{ width: '100%', marginBottom: '12px' }}>
                    🥢 Talheres Extras
                  </button>
                  <button className="btn-primary" onClick={() => handleCallWaiter('Pagamento')} style={{ width: '100%', marginBottom: '12px' }}>
                    💳 Solicitar Conta
                  </button>
                </>
              )}
              <button className="btn-secondary" onClick={() => setShowWaiterModal(false)} style={{ width: '100%' }}>
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Como deseja pagar?</h3>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: '20px' }}>
                <button className="btn-primary" onClick={() => {
                  setShowPaymentModal(false);
                  handlePayment('tudo');
                }} style={{ width: '100%', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>💳</div>
                  <div style={{ fontWeight: 'bold' }}>Pagar Tudo</div>
                  <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>R$ {cartTotal}</div>
                </button>
                
                {can('split_payment') && tableUsers.length > 1 && (
                  <button className="btn-primary" onClick={() => {
                    const perPerson = (parseFloat(cartTotal) / tableUsers.length).toFixed(2);
                    setShowPaymentModal(false);
                    handlePayment(`igual_${perPerson}`);
                  }} style={{ width: '100%', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>👥</div>
                    <div style={{ fontWeight: 'bold' }}>Dividir Igualmente</div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                      R$ {(parseFloat(cartTotal) / tableUsers.length).toFixed(2)} por pessoa ({tableUsers.length} pessoas)
                    </div>
                  </button>
                )}
                
                {can('split_payment') && (
                  <button className="btn-secondary" onClick={() => {
                    setShowPaymentModal(false);
                    setShowPartialPayment(true);
                  }} style={{ width: '100%', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px', border: '2px solid #D4AF37' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>✋</div>
                    <div style={{ fontWeight: 'bold', color: '#D4AF37' }}>Pagar Minha Parte</div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>Selecionar o que consumi</div>
                  </button>
                )}
              </div>
              
              <button className="btn-secondary" onClick={() => setShowPaymentModal(false)} style={{ width: '100%' }}>
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

      {showPartialPayment && (
        <div className="modal-overlay" onClick={() => setShowPartialPayment(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '80vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h3>Selecione o que você consumiu</h3>
              <button className="modal-close" onClick={() => setShowPartialPayment(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '16px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Marque os itens que você consumiu. Para itens compartilhados, você pode selecionar uma fração.
              </p>
              
              {orders.flatMap(order => order.items).map((item: any, idx: number) => {
                const product = combinedProducts.find(p => p.id === item.productId);
                if (!product) return null;
                const itemKey = `${item.productId}_${idx}`;
                const selectedAmount = selectedItemsForPayment[itemKey] || 0;
                const itemPrice = parseFloat(product.price) * item.quantity;
                
                return (
                  <div key={itemKey} style={{ 
                    border: '1px solid var(--bg-elevated)', 
                    borderRadius: '8px', 
                    padding: '12px', 
                    marginBottom: '12px',
                    background: selectedAmount > 0 ? 'rgba(212, 175, 55, 0.1)' : 'transparent'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{product.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {item.quantity}x R$ {product.price} = R$ {itemPrice.toFixed(2)}
                        </div>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={selectedAmount === itemPrice}
                        onChange={(e) => {
                          setSelectedItemsForPayment(prev => ({
                            ...prev,
                            [itemKey]: e.target.checked ? itemPrice : 0
                          }));
                        }}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                      />
                    </div>
                    
                    {selectedAmount > 0 && selectedAmount < itemPrice && (
                      <div style={{ fontSize: '0.75rem', color: '#D4AF37', marginTop: '8px' }}>
                        Pagando: R$ {selectedAmount.toFixed(2)} de R$ {itemPrice.toFixed(2)}
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                      {[0.25, 0.33, 0.5, 0.75, 1].map(fraction => (
                        <button 
                          key={fraction}
                          onClick={() => {
                            setSelectedItemsForPayment(prev => ({
                              ...prev,
                              [itemKey]: itemPrice * fraction
                            }));
                          }}
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.75rem',
                            background: selectedAmount === itemPrice * fraction ? '#D4AF37' : 'var(--bg-elevated)',
                            color: selectedAmount === itemPrice * fraction ? '#000' : 'var(--text)',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          {fraction === 1 ? 'Tudo' : fraction === 0.33 ? '1/3' : fraction === 0.5 ? '1/2' : fraction === 0.25 ? '1/4' : '3/4'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
              
              <div style={{ 
                position: 'sticky', 
                bottom: 0, 
                background: 'var(--bg)', 
                padding: '16px 0', 
                borderTop: '2px solid #D4AF37',
                marginTop: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '12px' }}>
                  <span>Minha Parte:</span>
                  <span style={{ color: '#D4AF37' }}>
                    R$ {Object.values(selectedItemsForPayment).reduce((sum, val) => sum + val, 0).toFixed(2)}
                  </span>
                </div>
                <button 
                  className="btn-primary" 
                  onClick={() => {
                    const total = Object.values(selectedItemsForPayment).reduce((sum, val) => sum + val, 0);
                    if (total > 0) {
                      handlePayment(`parcial_${total.toFixed(2)}`);
                      setShowPartialPayment(false);
                      setSelectedItemsForPayment({});
                    } else {
                      toast.error('Selecione pelo menos um item!');
                    }
                  }}
                  style={{ width: '100%', marginBottom: '8px' }}
                  disabled={Object.values(selectedItemsForPayment).reduce((sum, val) => sum + val, 0) === 0}
                >
                  Pagar Minha Parte
                </button>
                <button className="btn-secondary" onClick={() => setShowPartialPayment(false)} style={{ width: '100%' }}>
                  Voltar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNameModal && (
        <div className="modal-overlay" style={{ 
          background: 'linear-gradient(135deg, rgba(198, 40, 40, 0.95) 0%, rgba(26, 26, 26, 0.98) 100%)',
          backdropFilter: 'blur(10px)'
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '400px',
            background: 'linear-gradient(145deg, #1a1a1a 0%, #2d2d2d 100%)',
            border: '2px solid #D4AF37',
            boxShadow: '0 20px 60px rgba(212, 175, 55, 0.3)',
            animation: 'slideUp 0.5s ease-out'
          }}>
            <div style={{ textAlign: 'center', padding: '32px 24px' }}>
              <div style={{ 
                fontSize: '4rem', 
                marginBottom: '16px',
                filter: 'drop-shadow(0 0 20px rgba(212, 175, 55, 0.5))'
              }}>🏮</div>
              
              <h2 style={{ 
                fontSize: '1.8rem', 
                fontWeight: 'bold', 
                color: '#D4AF37',
                marginBottom: '8px',
                fontFamily: "'Cinzel', serif",
                textShadow: '0 2px 10px rgba(212, 175, 55, 0.3)'
              }}>
                Bem-vindo(a)!
              </h2>
              
              <p style={{ 
                fontSize: '1rem', 
                color: 'var(--text-muted)', 
                marginBottom: '32px',
                fontFamily: "'Noto Sans JP', sans-serif"
              }}>
                Mesa {tableNumber} • Sakura Dining
              </p>
              
              <div style={{ marginBottom: '24px', textAlign: 'left' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.9rem', 
                  color: '#D4AF37',
                  marginBottom: '8px',
                  fontWeight: '600'
                }}>
                  Digite seu nome
                </label>
                <input
                  type="text"
                  value={tempUserName}
                  onChange={(e) => setTempUserName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleConfirmName()}
                  placeholder="Ex: João Silva"
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '1.1rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '2px solid rgba(212, 175, 55, 0.3)',
                    borderRadius: '12px',
                    color: '#fff',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    fontFamily: "'Noto Sans JP', sans-serif"
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#D4AF37'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(212, 175, 55, 0.3)'}
                />
              </div>
              
              <button 
                onClick={handleConfirmName}
                disabled={!tempUserName.trim()}
                style={{
                  width: '100%',
                  padding: '16px',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  background: tempUserName.trim() 
                    ? 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)'
                    : 'rgba(212, 175, 55, 0.3)',
                  color: tempUserName.trim() ? '#000' : 'rgba(255, 255, 255, 0.3)',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: tempUserName.trim() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.3s ease',
                  boxShadow: tempUserName.trim() 
                    ? '0 4px 20px rgba(212, 175, 55, 0.4)' 
                    : 'none',
                  transform: 'translateY(0)',
                  fontFamily: "'Noto Sans JP', sans-serif"
                }}
                onMouseEnter={(e) => {
                  if (tempUserName.trim()) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 25px rgba(212, 175, 55, 0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = tempUserName.trim() 
                    ? '0 4px 20px rgba(212, 175, 55, 0.4)' 
                    : 'none';
                }}
              >
                Entrar na Mesa
              </button>
              
              <p style={{ 
                fontSize: '0.8rem', 
                color: 'var(--text-muted)', 
                marginTop: '16px',
                lineHeight: '1.4'
              }}>
                💡 Seu nome será visível para outros<br/>membros da mesa no modo compartilhado
              </p>
            </div>
          </div>
        </div>
      )}

      {showThankYouModal && (
        <div className="thank-you-overlay">
          <div className="thank-you-content">
            <div className="thank-you-icon">🏮</div>
            <h2 className="thank-you-title">ARIGATO</h2>
            <p className="thank-you-message">
              Obrigado pela sua visita!<br/>
              Esperamos vê-lo novamente em breve.
            </p>
            <button className="thank-you-btn" onClick={() => {
              setShowThankYouModal(false);
              router.push('/');
            }}>
              Iniciar Novo Pedido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
