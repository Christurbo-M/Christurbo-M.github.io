import BlogArticleLayout from '@/components/blog-article-layout';
import type { Metadata } from 'next';
import fs from 'fs';
import path from 'path';

// 静态导出（output: "export"）要求动态路由必须声明可预渲染的参数
export const dynamicParams = false;

// 从 public 目录读取 Markdown 文件（process.cwd() 在构建时指向项目根目录）
const BLOG_DIR = path.join(process.cwd(), 'public', 'blog');

// 生成所有文章的 slug 列表
export function generateStaticParams() {
  let files: string[] = [];

  try {
    files = fs.readdirSync(BLOG_DIR).filter((f: string) => f.endsWith('.md'));
  } catch (e) {
    console.error('Error reading blog directory:', BLOG_DIR, e);
    return [];
  }

  return files.map((file: string) => ({
    slug: file.replace('.md', ''),
  }));
}

// 浏览器标签页标题：文章标题 \ Christurbo
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const filePath = path.join(BLOG_DIR, `${slug}.md`);

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
    const titleLine = frontmatterMatch?.[1]
      .split('\n')
      .find((line) => line.trim().startsWith('title:'));
    const title = titleLine
      ?.split(':')
      .slice(1)
      .join(':')
      .trim()
      .replace(/^["']|["']$/g, '');

    return {
      title: title ? `${title} \\ Christurbo` : '博客 \\ Christurbo',
    };
  } catch {
    return { title: '博客 \\ Christurbo' };
  }
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const filePath = path.join(BLOG_DIR, `${slug}.md`);

  // 读取并解析 Markdown 文件
  let content: string;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    return <div>文章不存在</div>;
  }

  // 解析 frontmatter
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontmatterMatch) {
    return <div>文章格式错误</div>;
  }

  const frontmatterText = frontmatterMatch[1];
  const body = content.slice(frontmatterMatch[0].length);

  // 初始化元数据
  const metadata: {
    title: string;
    date: string;
    category: string;
    excerpt?: string;
    topics?: string[];
  } = {
    title: '',
    date: '',
    category: '',
    excerpt: '',
    topics: [],
  };

  // 解析 frontmatter
  for (const line of frontmatterText.split('\n')) {
    const [key, ...valueParts] = line.split(':');
    const value = valueParts.join(':').trim();

    if (key && value) {
      const cleanKey = key.trim();
      const cleanValue = value.replace(/^["']|["']$/g, '');

      switch (cleanKey) {
        case 'title':
          metadata.title = cleanValue;
          break;
        case 'date':
          metadata.date = cleanValue;
          break;
        case 'category':
          metadata.category = cleanValue;
          break;
        case 'excerpt':
          metadata.excerpt = cleanValue;
          break;
        case 'topics':
          const arrayMatch = value.match(/\[(.*)\]/);
          if (arrayMatch) {
            metadata.topics = arrayMatch[1]
              .split(',')
              .map((t) => t.trim().replace(/^["']|["']$/g, ''));
          }
          break;
      }
    }
  }

  // 解析 HTML，配置 marked 使用 highlight.js 进行语法高亮
  const { marked } = require('marked');
  const hljs = require('highlight.js');

  // marked 18：mangle / headerIds 等旧选项已在 v9 移除，这里只留仍然有效的配置
  marked.setOptions({
    pedantic: false,
    gfm: true,
    breaks: false,
  });

  // 注册自定义代码块渲染器，添加语言标签和高亮
  // marked 12+ 的 renderer.code 收到的是 token 对象：{ type, raw, lang, text }
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 属性值额外转义引号，防止 alt/title 里的引号撑破标签
  const escapeAttr = (s: string) => escapeHtml(s).replace(/"/g, '&quot;');

  marked.use({
    renderer: {
      // 图片：只输出 img，title 不落成原生 tooltip，交给下面的 paragraph 当图注
      image(token: { href?: string; text?: string }) {
        return `<img src="${escapeAttr(String(token?.href ?? ''))}" alt="${escapeAttr(
          String(token?.text ?? '')
        )}">`;
      },

      // 独占一段的图片：带 title 时升级成 figure + figcaption，否则退化成裸 img
      paragraph(this: any, token: { tokens?: { type?: string; title?: string | null }[] }) {
        const tokens = token?.tokens ?? [];
        const only = tokens.length === 1 && tokens[0].type === 'image' ? tokens[0] : null;

        if (only) {
          const img = this.image(only) as string;
          const caption = String(only.title ?? '').trim();
          return caption
            ? `<figure>${img}<figcaption>${escapeHtml(caption)}</figcaption></figure>`
            : img;
        }

        return `<p>${this.parser.parseInline(tokens)}</p>`;
      },

      code(token: { text?: string; lang?: string; raw?: string }) {
        const text = String(token?.text ?? token?.raw ?? '').replace(/\n$/, '');
        // info string 只取第一个词，并过滤成安全的语言标识（会进入 class 与属性值）
        const lang =
          (token?.lang || '')
            .trim()
            .split(/\s+/)[0]
            .replace(/[^a-zA-Z0-9+#._-]/g, '') || 'plaintext';
        const label =
          lang === 'plaintext' ? '代码块，可横向滚动' : `${lang} 代码块，可横向滚动`;

        try {
          // 已知语言走高亮；未标注语言（plaintext）只转义，避免目录树之类的文本被误判成代码
          const highlighted =
            lang !== 'plaintext' && hljs.getLanguage(lang)
              ? hljs.highlight(text, { language: lang }).value
              : lang !== 'plaintext'
                ? hljs.highlightAuto(text).value
                : escapeHtml(text);

          // tabindex=0 让可横向滚动的区域能被键盘到达（WCAG 2.1.1），role/aria-label 给出可读名称
          return `<div class="code-block" data-language="${lang}"><pre tabindex="0" role="region" aria-label="${label}"><code class="hljs language-${lang}">${highlighted}</code></pre></div>`;
        } catch (err) {
          console.error('Code highlighting error:', err);
          return `<div class="code-block" data-language="${lang}"><pre tabindex="0" role="region" aria-label="${label}"><code class="hljs language-${lang}">${escapeHtml(
            text
          )}</code></pre></div>`;
        }
      },
    },
  });

  const rawHtml: string = marked.parse(body);

  // 提取 h2 标题（marked 会生成带 id 属性的 h2，需要匹配 <h2 ...> 和 <h2>）
  const h2Regex = /<h2[^>]*>(.*?)<\/h2>/g;
  const sections: { id: string; number: string; title: string }[] = [];
  let match: RegExpExecArray | null;
  let sectionIndex = 0;
  while ((match = h2Regex.exec(rawHtml)) !== null) {
    sectionIndex++;
    sections.push({
      id: `section-${sectionIndex}`,
      number: sectionIndex.toString().padStart(2, '0'),
      title: match[1].replace(/<[^>]+>/g, ''), // 去掉内部可能的标签
    });
  }

  // 将文章 HTML 里的 h2 注入 section-N id，使 TOC 锚点可跳转
  let counter = 0;
  const html = rawHtml.replace(/<h2[^>]*>/g, () => {
    counter++;
    return `<h2 id="section-${counter}">`;
  });

  return (
    <BlogArticleLayout
      title={metadata.title}
      sections={sections}
      metadata={{
        published: metadata.date,
        category: metadata.category,
        topics: metadata.topics,
      }}
    >
      <article
        className="prose prose-foreground max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </BlogArticleLayout>
  );
}
