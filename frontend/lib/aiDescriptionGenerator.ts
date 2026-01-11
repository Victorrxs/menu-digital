/**
 * 🤖 GERADOR DE DESCRIÇÕES COM IA
 * 
 * Gera descrições vendedoras para produtos usando IA
 * Modo MOCK: Respostas pré-definidas (não precisa API key)
 * Modo REAL: Integração com OpenAI (requer OPENAI_API_KEY)
 */

interface ProductDescription {
  name: string;
  category: string;
  description: string;
  tags: string[];
  suggestedPrice?: string;
}

// 🎭 MOCK: Templates de descrições por categoria
const MOCK_TEMPLATES: Record<string, string[]> = {
  sushi: [
    'Expertamente preparado com {ingredient} fresco do dia. Arroz japonês temperado com vinagre especial e finalizado com {detail}. Uma explosão de sabores autênticos.',
    'Nossa interpretação premium do clássico japonês. Combina {ingredient} selecionado com técnica tradicional. Derrete na boca e surpreende a cada mordida.',
    '{ingredient} de primeira qualidade, cortado à mão pelo nosso sushiman. Servido sobre arroz especial e acompanhado de {detail}. Experiência sublime.',
  ],
  sashimi: [
    'Fatias generosas de {ingredient} ultra-fresco, servido com wasabi artesanal e shoyu premium. Pureza e frescor em cada pedaço.',
    '{ingredient} selecionado direto do mercado, cortado na espessura perfeita para ressaltar o sabor natural. Acompanha {detail}.',
    'Apresentação elegante de {ingredient} premium. Textura sedosa e sabor delicado que encanta paladares refinados. Servido com {detail}.',
  ],
  entrada: [
    '{ingredient} preparado de forma única para abrir seu apetite. {detail} e finalizado com toque especial da casa. Irresistível.',
    'Entrada leve e saborosa com {ingredient} como protagonista. {detail} para criar harmonia de texturas. Perfeito para compartilhar.',
    'Nossa versão premium deste clássico. {ingredient} temperado com maestria e {detail}. Começo perfeito para sua refeição.',
  ],
  bebida: [
    '{ingredient} cuidadosamente selecionado para harmonizar com pratos japoneses. {detail} e servido na temperatura ideal. Refrescante.',
    'Bebida premium que complementa perfeitamente nossa gastronomia. {ingredient} de origem controlada, {detail}. Experiência completa.',
    '{ingredient} autêntico servido de maneira tradicional. {detail} para preservar características originais. Acompanhamento perfeito.',
  ],
  sobremesa: [
    'Doce tradicional japonês com toque contemporâneo. {ingredient} de qualidade superior e {detail}. Final memorável para sua refeição.',
    '{ingredient} harmonizado com técnica milenar. {detail} para criar equilíbrio perfeito de doçura. Delicado e surpreendente.',
    'Nossa sobremesa especial com {ingredient} autêntico. {detail} e apresentação impecável. Fechar com chave de ouro.',
  ],
};

const MOCK_INGREDIENTS: Record<string, string[]> = {
  sushi: ['salmão', 'atum', 'peixe branco', 'camarão', 'polvo'],
  sashimi: ['salmão premium', 'atum vermelho', 'hamachi', 'peixe do dia'],
  entrada: ['edamame', 'gyoza', 'tempura', 'tofu'],
  bebida: ['sake artesanal', 'cerveja japonesa', 'chá verde', 'whisky japonês'],
  sobremesa: ['mochi', 'dorayaki', 'matcha', 'azuki'],
};

const MOCK_DETAILS: Record<string, string[]> = {
  sushi: ['gergelim torrado', 'cebolinha fresca', 'molho especial', 'cream cheese'],
  sashimi: ['gengibre em conserva', 'rabanete daikon', 'flores comestíveis', 'limão siciliano'],
  entrada: ['molho ponzu', 'molho teriyaki caseiro', 'sementes de gergelim', 'coentro fresco'],
  bebida: ['Notas florais e frutadas', 'Refrescância balanceada', 'Servido gelado', 'Corpo médio e suave'],
  sobremesa: ['calda de açúcar mascavo', 'recheio cremoso', 'textura aveludada', 'toque cítrico'],
};

/**
 * Gera descrição MOCK (sem API)
 */
function generateMockDescription(productName: string, category: string): ProductDescription {
  const cat = category.toLowerCase();
  const templates = MOCK_TEMPLATES[cat] || MOCK_TEMPLATES.entrada;
  const ingredients = MOCK_INGREDIENTS[cat] || MOCK_INGREDIENTS.entrada;
  const details = MOCK_DETAILS[cat] || MOCK_DETAILS.entrada;
  
  // Escolher template aleatório
  const template = templates[Math.floor(Math.random() * templates.length)];
  const ingredient = ingredients[Math.floor(Math.random() * ingredients.length)];
  const detail = details[Math.floor(Math.random() * details.length)];
  
  // Substituir placeholders
  const description = template
    .replace('{ingredient}', ingredient)
    .replace('{detail}', detail);
  
  // Gerar tags
  const tags = [cat, ingredient.split(' ')[0], 'premium', 'autêntico'];
  
  return {
    name: productName,
    category,
    description,
    tags,
    suggestedPrice: generateSuggestedPrice(category)
  };
}

/**
 * Gera preço sugerido baseado na categoria
 */
function generateSuggestedPrice(category: string): string {
  const priceRanges: Record<string, [number, number]> = {
    entrada: [18, 35],
    sushi: [25, 60],
    sashimi: [35, 80],
    bebida: [12, 120],
    sobremesa: [15, 28],
  };
  
  const range = priceRanges[category.toLowerCase()] || [20, 50];
  const price = Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
  
  return price.toFixed(2);
}

/**
 * Gera descrição via OpenAI (modo REAL)
 */
async function generateAIDescription(
  productName: string,
  category: string,
  apiKey?: string
): Promise<ProductDescription> {
  if (!apiKey || apiKey === 'MOCK') {
    // Fallback para mock se não tiver API key
    return generateMockDescription(productName, category);
  }
  
  try {
    const prompt = `Você é um copywriter especialista em gastronomia japonesa de alta qualidade.

Crie uma descrição vendedora e elegante para o seguinte prato:
Nome: ${productName}
Categoria: ${category}

A descrição deve:
- Ter 2-3 frases curtas
- Destacar ingredientes e técnica
- Criar desejo de experimentar
- Usar vocabulário sofisticado mas acessível
- Evocar sensações (textura, sabor, aroma)

Retorne APENAS a descrição, sem títulos ou formatação.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Você é um copywriter especialista em gastronomia japonesa premium.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.8
      })
    });
    
    if (!response.ok) {
      throw new Error('Erro na API da OpenAI');
    }
    
    const data = await response.json();
    const description = data.choices[0].message.content.trim();
    
    return {
      name: productName,
      category,
      description,
      tags: [category, 'premium', 'AI-generated'],
      suggestedPrice: generateSuggestedPrice(category)
    };
  } catch (error) {
    console.error('Erro ao gerar descrição via IA:', error);
    // Fallback para mock em caso de erro
    return generateMockDescription(productName, category);
  }
}

/**
 * Hook React para usar o gerador
 */
import { useState } from 'react';

export function useAIDescriptionGenerator(apiKey?: string) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const generateDescription = async (
    productName: string,
    category: string,
    useMock: boolean = true
  ): Promise<ProductDescription> => {
    setIsGenerating(true);
    setError(null);
    
    try {
      if (useMock || !apiKey) {
        // Simular delay de API
        await new Promise(resolve => setTimeout(resolve, 1500));
        return generateMockDescription(productName, category);
      } else {
        return await generateAIDescription(productName, category, apiKey);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar descrição';
      setError(message);
      // Fallback para mock
      return generateMockDescription(productName, category);
    } finally {
      setIsGenerating(false);
    }
  };
  
  return {
    generateDescription,
    isGenerating,
    error
  };
}

/**
 * Componente de exemplo para usar no admin
 */
interface AIDescriptionButtonProps {
  productName: string;
  category: string;
  onDescriptionGenerated: (description: string) => void;
}

export function AIDescriptionButton({
  productName,
  category,
  onDescriptionGenerated
}: AIDescriptionButtonProps) {
  const { generateDescription, isGenerating } = useAIDescriptionGenerator();
  
  const handleGenerate = async () => {
    const result = await generateDescription(productName, category, true);
    onDescriptionGenerated(result.description);
  };
  
  return (
    <button
      onClick={handleGenerate}
      disabled={isGenerating || !productName}
      style={{
        background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '8px',
        fontSize: '0.85rem',
        fontWeight: '600',
        cursor: isGenerating ? 'wait' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        opacity: isGenerating || !productName ? 0.6 : 1
      }}
    >
      {isGenerating ? (
        <>
          <span className="spinner" style={{ animation: 'spin 1s linear infinite' }}>⚙️</span>
          Gerando...
        </>
      ) : (
        <>
          <span>✨</span>
          Gerar com IA
        </>
      )}
    </button>
  );
}

export default {
  generateMockDescription,
  generateAIDescription,
  useAIDescriptionGenerator,
  AIDescriptionButton
};
