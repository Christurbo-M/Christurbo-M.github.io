import BlogArticleLayout from '@/components/blog-article-layout';

// 静态导出（output: "export"）要求动态路由必须声明可预渲染的参数
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { slug: 'anthropic-design-inspiration' },
    { slug: 'nextjs-tailwind-setup' },
  ];
}

export default function BlogArticlePage() {
  const sections = [
    { id: 'section-1', number: '01', title: '设计理念' },
    { id: 'section-2', number: '02', title: '核心原则' },
    { id: 'section-3', number: '03', title: '实践应用' },
  ];

  return (
    <BlogArticleLayout
      title="Anthropic 的设计灵感"
      sections={sections}
      metadata={{
        published: '2026年12月13日',
        category: '设计',
        topics: ['设计系统', '网页设计', 'UI/UX', '排版'],
      }}
    >
      <section id="section-1">
        <h2>设计理念</h2>
        <p>
          Anthropic 的网站设计展现了现代科技公司如何通过极简主义美学传达深层的价值观。与许多充满视觉元素的科技网站不同，Anthropic 选择了克制和优雅的表达方式——每一个设计决策都服务于用户理解和信息传达。
        </p>
        <p>
          这种设计哲学背后有着清晰的逻辑：在信息爆炸的时代，简洁本身就是一种力量。通过精心控制的色彩、间距和排版，Anthropic 创造了一个沉静而有说服力的视觉环境，让访客能够专注于内容本身，而不是被华丽的装饰分散注意力。
        </p>
      </section>

      <section id="section-2">
        <h2>核心原则</h2>
        <p>
          拆解 Anthropic 的设计，我们可以提取出几个关键原则：
        </p>
        <ul>
          <li>
            <strong>色彩克制：</strong>采用中性色调配合高对比度文字，创造出专业、时尚的视觉氛围。这种配色方案不仅易于阅读，还能承载多种内容类型而不显得凌乱。
          </li>
          <li>
            <strong>空间呼吸：</strong>充足的留白让每个元素都有明确的视觉重量。不是为了填满空间而放置内容，而是通过精心的间距创造出秩序和优雅。
          </li>
          <li>
            <strong>排版层级：</strong>通过字体大小、粗细和行高的变化，建立清晰的信息优先级。读者可以快速扫描并理解内容结构，而无需阅读全文。
          </li>
          <li>
            <strong>功能性导航：</strong>导航设计以易用性为首要目标，不追求视觉奇特性。按钮、链接和交互元素的设计都遵循用户的直觉。
          </li>
          <li>
            <strong>内容优先：</strong>设计的目的是服务内容，而非压倒内容。排版、间距和视觉强调都在为信息的清晰传达而工作。
          </li>
        </ul>
      </section>

      <section id="section-3">
        <h2>实践应用</h2>
        <p>
          将这些设计原则应用到自己的项目中，关键是保持一致的设计理念。使用 Next.js 和 Tailwind CSS，我们可以建立一套设计系统，确保每个页面都遵循相同的原则，同时保有足够的灵活性来适应不同的内容。
        </p>
        <p>
          具体来说，建立明确的设计令牌——定义色彩、间距、排版等基础元素。这样做的好处是显而易见的：首先，新页面的开发速度加快了，因为大多数决策已经做好；其次，整个网站的视觉一致性得到了保证；最后，日后的调整和迭代变得容易得多。
        </p>
        <p>
          Anthropic 的案例提醒我们，伟大的设计不是关于有多少创意，而是关于有多少克制。通过深思熟虑的决策、一致的执行和对细节的关注，我们可以创造出既美观又高效的数字产品。
        </p>
      </section>
    </BlogArticleLayout>
  );
}
