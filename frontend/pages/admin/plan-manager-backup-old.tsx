/**
 * Plan Manager - Gerenciamento de Restaurantes (Tenants)
 * 
 * Interface administrativa para:
 * - Listar restaurantes
 * - Criar novos restaurantes
 * - Editar branding com live preview
 * - Gerenciar planos
 */

import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { useRestaurant } from '../../contexts/RestaurantContext';
import { BrandingPreview } from '../../components/BrandingPreview';

type PlanType = 'STARTER' | 'PRO' | 'ENTERPRISE';

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  plan: PlanType;
  email?: string;
  phone?: string;
  logoUrl?: string;
  primaryColor: string;
  bgColor: string;
  fontFamily: string;
  coverUrl?: string;
  planStartedAt: string;
}

interface RestaurantFormData {
  name: string;
  slug: string;
  plan: PlanType;
  email: string;
  phone: string;
  logoUrl: string;
  primaryColor: string;
  bgColor: string;
  fontFamily: string;
  coverUrl: string;
}

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter (Modern Sans-Serif)' },
  { value: 'Playfair Display', label: 'Playfair Display (Elegant Serif)' },
  { value: 'Lato', label: 'Lato (Clean Sans-Serif)' },
  { value: 'Roboto', label: 'Roboto (Google Default)' },
  { value: 'Montserrat', label: 'Montserrat (Geometric)' },
  { value: 'Courier New', label: 'Courier (Monospace)' },
];

const PlanManagerNew: React.FC = () => {
  const { restaurant, setRestaurant } = useRestaurant();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<RestaurantData | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<RestaurantFormData>({
    defaultValues: {
      name: '',
      slug: '',
      plan: 'STARTER',
      email: '',
      phone: '',
      logoUrl: '',
      primaryColor: '#D4AF37',
      bgColor: '#0f172a',
      fontFamily: 'Inter',
      coverUrl: '',
    }
  });

  // Watch para live preview
  const watchedValues = watch();

  // Carregar restaurantes
  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = () => {
    const stored = localStorage.getItem('all_restaurants');
    if (stored) {
      setRestaurants(JSON.parse(stored));
    }
  };

  const handleOpenNew = () => {
    setEditingRestaurant(null);
    setLogoPreview(null);
    reset({
      name: '',
      slug: '',
      plan: 'STARTER',
      email: '',
      phone: '',
      logoUrl: '',
      primaryColor: '#D4AF37',
      bgColor: '#0f172a',
      fontFamily: 'Inter',
      coverUrl: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (rest: RestaurantData) => {
    setEditingRestaurant(rest);
    setLogoPreview(rest.logoUrl || null);
    reset({
      name: rest.name,
      slug: rest.slug,
      plan: rest.plan,
      email: rest.email || '',
      phone: rest.phone || '',
      logoUrl: rest.logoUrl || '',
      primaryColor: rest.primaryColor,
      bgColor: rest.bgColor,
      fontFamily: rest.fontFamily,
      coverUrl: rest.coverUrl || '',
    });
    setShowModal(true);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLogoPreview(result);
        setValue('logoUrl', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: RestaurantFormData) => {
    try {
      if (editingRestaurant) {
        // Atualizar existente
        const updated: RestaurantData = {
          ...editingRestaurant,
          ...data,
        };

        const updatedList = restaurants.map(r =>
          r.id === editingRestaurant.id ? updated : r
        );

        setRestaurants(updatedList);
        localStorage.setItem('all_restaurants', JSON.stringify(updatedList));

        // Se for o restaurante atual, atualizar também
        if (restaurant?.id === editingRestaurant.id) {
          setRestaurant(updated);
          localStorage.setItem('current_restaurant', JSON.stringify(updated));
        }

        toast.success('Restaurante atualizado com sucesso!');
      } else {
        // Criar novo
        const newRestaurant: RestaurantData = {
          id: Date.now().toString(),
          ...data,
          planStartedAt: new Date().toISOString(),
        };

        const updatedList = [...restaurants, newRestaurant];
        setRestaurants(updatedList);
        localStorage.setItem('all_restaurants', JSON.stringify(updatedList));

        toast.success('Restaurante criado com sucesso!');
      }

      setShowModal(false);
      reset();
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast.error('Erro ao salvar restaurante');
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este restaurante?')) return;

    const updated = restaurants.filter(r => r.id !== id);
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    toast.success('Restaurante excluído');
  };

  const handleSetAsCurrent = (rest: RestaurantData) => {
    setRestaurant(rest);
    localStorage.setItem('current_restaurant', JSON.stringify(rest));
    toast.success(`${rest.name} definido como restaurante atual`);
  };

  const getPlanInfo = (plan: PlanType) => {
    const info = {
      STARTER: { label: '🌱 Starter', color: '#10B981' },
      PRO: { label: '🚀 Pro', color: '#3B82F6' },
      ENTERPRISE: { label: '👑 Enterprise', color: '#8B5CF6' },
    };
    return info[plan];
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      padding: '24px',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        marginBottom: '32px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}>
          <div>
            <h1 style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#fff',
              margin: 0,
              marginBottom: '8px',
            }}>
              🏢 Gerenciamento de Restaurantes
            </h1>
            <p style={{
              color: '#94a3b8',
              margin: 0,
            }}>
              Crie e personalize a identidade visual de cada tenant
            </p>
          </div>
          <button
            onClick={handleOpenNew}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
            }}
          >
            ➕ Novo Restaurante
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginTop: '24px',
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}>
              Total de Restaurantes
            </div>
            <div style={{ color: '#fff', fontSize: '24px', fontWeight: 'bold' }}>
              {restaurants.length}
            </div>
          </div>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <div style={{ color: '#10B981', fontSize: '13px', marginBottom: '4px' }}>
              Plano Starter
            </div>
            <div style={{ color: '#10B981', fontSize: '24px', fontWeight: 'bold' }}>
              {restaurants.filter(r => r.plan === 'STARTER').length}
            </div>
          </div>
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <div style={{ color: '#3B82F6', fontSize: '13px', marginBottom: '4px' }}>
              Plano Pro
            </div>
            <div style={{ color: '#3B82F6', fontSize: '24px', fontWeight: 'bold' }}>
              {restaurants.filter(r => r.plan === 'PRO').length}
            </div>
          </div>
          <div style={{
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <div style={{ color: '#8B5CF6', fontSize: '13px', marginBottom: '4px' }}>
              Plano Enterprise
            </div>
            <div style={{ color: '#8B5CF6', fontSize: '24px', fontWeight: 'bold' }}>
              {restaurants.filter(r => r.plan === 'ENTERPRISE').length}
            </div>
          </div>
        </div>
      </div>

      {/* Tabela de Restaurantes */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        overflow: 'hidden',
      }}>
        <div style={{
          overflowX: 'auto',
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
          }}>
            <thead>
              <tr style={{
                background: 'rgba(0,0,0,0.3)',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
              }}>
                <th style={{ padding: '16px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Logo
                </th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Nome
                </th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Slug (URL)
                </th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Plano
                </th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Tema
                </th>
                <th style={{ padding: '16px', textAlign: 'right', color: '#94a3b8', fontWeight: '600', fontSize: '13px' }}>
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((rest) => {
                const planInfo = getPlanInfo(rest.plan);
                const isActive = restaurant?.id === rest.id;

                return (
                  <tr key={rest.id} style={{
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    background: isActive ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
                  }}>
                    <td style={{ padding: '16px' }}>
                      {rest.logoUrl ? (
                        <img
                          src={rest.logoUrl}
                          alt={rest.name}
                          style={{
                            width: '48px',
                            height: '48px',
                            objectFit: 'contain',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.05)',
                            padding: '4px',
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '48px',
                          height: '48px',
                          background: rest.primaryColor,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          color: '#000',
                          fontSize: '20px',
                        }}>
                          {rest.name.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div>
                        <div style={{ color: '#fff', fontWeight: '600', marginBottom: '4px' }}>
                          {rest.name}
                          {isActive && (
                            <span style={{
                              marginLeft: '8px',
                              padding: '2px 8px',
                              background: '#D4AF37',
                              color: '#000',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                            }}>
                              ATIVO
                            </span>
                          )}
                        </div>
                        {rest.email && (
                          <div style={{ color: '#64748b', fontSize: '13px' }}>
                            {rest.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <code style={{
                        color: '#D4AF37',
                        background: 'rgba(212, 175, 55, 0.1)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '13px',
                      }}>
                        /{rest.slug}
                      </code>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '6px 12px',
                        background: `${planInfo.color}20`,
                        color: planInfo.color,
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '600',
                        border: `1px solid ${planInfo.color}40`,
                      }}>
                        {planInfo.label}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          background: rest.primaryColor,
                          borderRadius: '4px',
                          border: '2px solid rgba(255,255,255,0.2)',
                        }} />
                        <div style={{
                          width: '24px',
                          height: '24px',
                          background: rest.bgColor,
                          borderRadius: '4px',
                          border: '2px solid rgba(255,255,255,0.2)',
                        }} />
                      </div>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        {!isActive && (
                          <button
                            onClick={() => handleSetAsCurrent(rest)}
                            style={{
                              padding: '8px 12px',
                              background: 'rgba(59, 130, 246, 0.2)',
                              color: '#3B82F6',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '13px',
                              fontWeight: '600',
                            }}
                          >
                            🎯 Ativar
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenEdit(rest)}
                          style={{
                            padding: '8px 12px',
                            background: 'rgba(234, 179, 8, 0.2)',
                            color: '#EAB308',
                            border: '1px solid rgba(234, 179, 8, 0.3)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                          }}
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => window.open(`http://localhost:3000/${rest.slug}/menu`, '_blank')}
                          style={{
                            padding: '8px 12px',
                            background: 'rgba(16, 185, 129, 0.2)',
                            color: '#10B981',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                          }}
                        >
                          🔗 Acessar
                        </button>
                        <button
                          onClick={() => handleDelete(rest.id)}
                          style={{
                            padding: '8px 12px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#EF4444',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {restaurants.length === 0 && (
          <div style={{
            padding: '48px',
            textAlign: 'center',
            color: '#64748b',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏢</div>
            <p style={{ margin: 0, fontSize: '16px' }}>
              Nenhum restaurante cadastrado ainda
            </p>
            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
              Clique em "Novo Restaurante" para começar
            </p>
          </div>
        )}
      </div>

      {/* Modal de Edição com Live Preview */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            overflow: 'auto',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#1a1a1a',
              borderRadius: '20px',
              maxWidth: '1400px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header do Modal */}
            <div style={{
              padding: '24px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              background: '#1a1a1a',
              zIndex: 1,
            }}>
              <h2 style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#D4AF37',
              }}>
                {editingRestaurant ? '✏️ Editar Restaurante' : '➕ Novo Restaurante'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#999',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                ✕
              </button>
            </div>

            {/* Conteúdo: Duas Colunas */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '24px',
                padding: '24px',
              }}>
                {/* COLUNA ESQUERDA: Controles */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                }}>
                  {/* Informações Básicas */}
                  <div>
                    <h3 style={{
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      marginBottom: '16px',
                    }}>
                      📋 Informações Básicas
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                          Nome do Restaurante *
                        </label>
                        <input
                          {...register('name', { required: 'Nome é obrigatório' })}
                          style={{
                            width: '100%',
                            padding: '12px',
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '14px',
                            outline: 'none',
                          }}
                          placeholder="Ex: Sakura Sushi"
                        />
                        {errors.name && <span style={{ color: '#EF4444', fontSize: '12px' }}>{errors.name.message}</span>}
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                          Slug (URL) *
                        </label>
                        <input
                          {...register('slug', { 
                            required: 'Slug é obrigatório',
                            pattern: {
                              value: /^[a-z0-9-]+$/,
                              message: 'Apenas letras minúsculas, números e hífen'
                            }
                          })}
                          style={{
                            width: '100%',
                            padding: '12px',
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '14px',
                            outline: 'none',
                          }}
                          placeholder="Ex: sakura-sushi"
                        />
                        <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>
                          URL: localhost:3000/{watchedValues.slug || 'seu-slug'}/menu
                        </div>
                        {errors.slug && <span style={{ color: '#EF4444', fontSize: '12px' }}>{errors.slug.message}</span>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                            Email
                          </label>
                          <input
                            {...register('email')}
                            type="email"
                            style={{
                              width: '100%',
                              padding: '12px',
                              background: 'rgba(0,0,0,0.4)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#fff',
                              fontSize: '14px',
                              outline: 'none',
                            }}
                            placeholder="contato@restaurante.com"
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                            Telefone
                          </label>
                          <input
                            {...register('phone')}
                            type="tel"
                            style={{
                              width: '100%',
                              padding: '12px',
                              background: 'rgba(0,0,0,0.4)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#fff',
                              fontSize: '14px',
                              outline: 'none',
                            }}
                            placeholder="(11) 99999-9999"
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                          Plano
                        </label>
                        <Controller
                          name="plan"
                          control={control}
                          render={({ field }) => (
                            <select
                              {...field}
                              style={{
                                width: '100%',
                                padding: '12px',
                                background: 'rgba(0,0,0,0.4)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '14px',
                                cursor: 'pointer',
                                outline: 'none',
                              }}
                            >
                              <option value="STARTER">🌱 Starter - Básico</option>
                              <option value="PRO">🚀 Pro - Avançado</option>
                              <option value="ENTERPRISE">👑 Enterprise - Completo</option>
                            </select>
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Branding */}
                  <div>
                    <h3 style={{
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      marginBottom: '16px',
                    }}>
                      🎨 Personalização Visual (Branding)
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                          Logo (Upload ou URL)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          style={{
                            width: '100%',
                            padding: '12px',
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '14px',
                            cursor: 'pointer',
                          }}
                        />
                        {logoPreview && (
                          <div style={{ marginTop: '8px' }}>
                            <img
                              src={logoPreview}
                              alt="Preview"
                              style={{
                                maxHeight: '60px',
                                maxWidth: '100%',
                                objectFit: 'contain',
                                borderRadius: '8px',
                                background: 'rgba(255,255,255,0.05)',
                                padding: '8px',
                              }}
                            />
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                            Cor Principal (Botões)
                          </label>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Controller
                              name="primaryColor"
                              control={control}
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="color"
                                  style={{
                                    width: '60px',
                                    height: '40px',
                                    border: '2px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                  }}
                                />
                              )}
                            />
                            <input
                              {...register('primaryColor')}
                              type="text"
                              style={{
                                flex: 1,
                                padding: '10px',
                                background: 'rgba(0,0,0,0.4)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '13px',
                                outline: 'none',
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                            Cor de Fundo
                          </label>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Controller
                              name="bgColor"
                              control={control}
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="color"
                                  style={{
                                    width: '60px',
                                    height: '40px',
                                    border: '2px solid rgba(255,255,255,0.2)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                  }}
                                />
                              )}
                            />
                            <input
                              {...register('bgColor')}
                              type="text"
                              style={{
                                flex: 1,
                                padding: '10px',
                                background: 'rgba(0,0,0,0.4)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '13px',
                                outline: 'none',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px' }}>
                          Fonte (Typography)
                        </label>
                        <Controller
                          name="fontFamily"
                          control={control}
                          render={({ field }) => (
                            <select
                              {...field}
                              style={{
                                width: '100%',
                                padding: '12px',
                                background: 'rgba(0,0,0,0.4)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '14px',
                                cursor: 'pointer',
                                outline: 'none',
                              }}
                            >
                              {FONT_OPTIONS.map(font => (
                                <option key={font.value} value={font.value}>
                                  {font.label}
                                </option>
                              ))}
                            </select>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* COLUNA DIREITA: Live Preview */}
                <div style={{
                  position: 'sticky',
                  top: '100px',
                  height: 'fit-content',
                }}>
                  <h3 style={{
                    color: '#fff',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginBottom: '16px',
                  }}>
                    👁️ Preview em Tempo Real
                  </h3>
                  <BrandingPreview
                    restaurantName={watchedValues.name || 'Seu Restaurante'}
                    logoUrl={logoPreview || watchedValues.logoUrl}
                    primaryColor={watchedValues.primaryColor}
                    bgColor={watchedValues.bgColor}
                    fontFamily={watchedValues.fontFamily}
                  />
                </div>
              </div>

              {/* Footer com Botões */}
              <div style={{
                padding: '24px',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end',
                position: 'sticky',
                bottom: 0,
                background: '#1a1a1a',
              }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '12px 24px',
                    background: 'rgba(255,255,255,0.05)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    padding: '12px 24px',
                    background: isSubmitting ? '#666' : 'linear-gradient(135deg, #D4AF37, #FFD700)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {isSubmitting ? 'Salvando...' : editingRestaurant ? '💾 Salvar Alterações' : '✨ Criar Restaurante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanManagerNew;
