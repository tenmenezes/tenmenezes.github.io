// Campos traduzíveis usam { pt, en } e são resolvidos pelo hook useLocalized.
// `date` fica em ISO e é formatada conforme o idioma; `readTime` é em minutos.

export const posts = [
  {
    slug: 'designing-with-restraint',
    title: { pt: 'Projetando com Contenção', en: 'Designing with Restraint' },
    date: '2025-11-20',
    category: 'Frontend',
    excerpt: {
      pt: 'Como reduzir excessos visuais pode tornar interfaces web mais claras, consistentes e fáceis de manter.',
      en: 'How cutting visual excess can make web interfaces clearer, more consistent and easier to maintain.',
    },
    readTime: 5,
    content: {
      pt: `
Existe algo em comum entre interfaces que continuam funcionando bem com o tempo: **elas não dependem de exagero**.

- Menos cor  
- Menos ruído  
- Menos decisões visuais feitas só para preencher espaço  

Não se trata apenas de seguir uma estética minimalista. A ideia é **reduzir a complexidade** para que a interface fique mais clara, consistente e fácil de evoluir.

## O problema da complexidade visual

Durante o desenvolvimento, é normal recorrer a soluções visuais rápidas.

Um botão não chama atenção o suficiente → ganha uma nova cor.  
Uma seção parece sem vida → ganha mais contraste.

O problema é que cada nova escolha acaba criando **uma regra nova**, mesmo que isso não esteja explícito.

Com o tempo:
- decisões se acumulam  
- a interface fica mais difícil de manter  
- surgem inconsistências entre componentes  

## Contenção como estratégia

Trabalhar com uma paleta mais restrita obriga decisões mais conscientes.

- A hierarquia passa a depender mais da **tipografia**
- O espaçamento organiza melhor os blocos
- Componentes ficam mais consistentes e reutilizáveis

Esse tipo de abordagem reduz correções constantes e torna o sistema mais previsível.

## O impacto no desenvolvimento

Quando o design é mais contido, o desenvolvimento também tende a ficar mais simples.

O código costuma ter:
- menos variações  
- menos exceções  
- menos remendos  

Os componentes ficam mais fáceis de:
- reaproveitar  
- entender  
- manter  

No fim, isso reduz tanto a complexidade **visual** quanto **estrutural**.

## O que vale a pena manter

Antes de adicionar uma nova cor ou variação, vale perguntar:

> Isso resolve o problema ou só disfarça?

Na maioria dos casos:
- ajustar estrutura  
- melhorar espaçamento  
- refinar hierarquia  

traz uma solução mais consistente.

Interfaces que envelhecem bem não são as mais chamativas,  
são as que continuam **claras, coerentes e fáceis de usar** com o tempo.
`.trim(),
      en: `
There is something shared by interfaces that keep working well over time: **they don't rely on excess**.

- Less color
- Less noise
- Fewer visual decisions made just to fill space

This isn't only about following a minimalist aesthetic. The idea is to **reduce complexity** so the interface becomes clearer, more consistent and easier to evolve.

## The problem with visual complexity

During development, it's normal to reach for quick visual fixes.

A button doesn't stand out enough → it gets a new color.
A section feels lifeless → it gets more contrast.

The problem is that every new choice ends up creating **a new rule**, even if it isn't explicit.

Over time:
- decisions pile up
- the interface becomes harder to maintain
- inconsistencies appear between components

## Restraint as a strategy

Working with a more limited palette forces more deliberate decisions.

- Hierarchy relies more on **typography**
- Spacing organizes blocks better
- Components become more consistent and reusable

This approach reduces constant fixes and makes the system more predictable.

## The impact on development

When the design is more restrained, development also tends to get simpler.

The code usually has:
- fewer variations
- fewer exceptions
- fewer patches

Components become easier to:
- reuse
- understand
- maintain

In the end, this reduces both **visual** and **structural** complexity.

## What is worth keeping

Before adding a new color or variation, it's worth asking:

> Does this solve the problem or just hide it?

In most cases:
- adjusting structure
- improving spacing
- refining hierarchy

leads to a more consistent solution.

Interfaces that age well aren't the flashiest ones,
they're the ones that stay **clear, coherent and easy to use** over time.
`.trim(),
    },
  },
]
