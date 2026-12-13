import BlogArticleLayout from '@/components/blog-article-layout';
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

  // 解析 HTML
  const { marked } = require('marked');
  const html = marked.parse(body);

  // 提取 h2 标题生成目录
  const headings = html.match(/<h2>(.*?)<\/h2>/g) || [];
  const sections = headings.map((heading: string, index: number) => {
    const id = `section-${index + 1}`;
    const number = (index + 1).toString().padStart(2, '0');
    const title = heading.replace(/<h2>|<\/h2>/g, '');
    return { id, number, title };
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
