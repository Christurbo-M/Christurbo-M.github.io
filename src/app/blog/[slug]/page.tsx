import BlogArticleLayout from '@/components/blog-article-layout';
import { getBlogPostBySlug, getAllBlogPosts } from '@/lib/markdown';

// 静态导出（output: "export"）要求动态路由必须声明可预渲染的参数
export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default function BlogArticlePage({ params }: { params: { slug: string } }) {
  const post = getBlogPostBySlug(params.slug);

  if (!post) {
    return <div>文章不存在</div>;
  }

  // 解析 Markdown 内容中的标题，生成目录
  const headings = post.html.match(/<h2>(.*?)<\/h2>/g) || [];
  const sections = headings.map((heading, index) => {
    const id = `section-${index + 1}`;
    const number = (index + 1).toString().padStart(2, '0');
    // 提取纯文本标题
    const title = heading.replace(/<h2>|<\/h2>/g, '');
    return { id, number, title };
  });

  return (
    <BlogArticleLayout
      title={post.frontmatter.title}
      sections={sections}
      metadata={{
        published: post.frontmatter.date,
        category: post.frontmatter.category,
        topics: post.frontmatter.topics,
      }}
    >
      {/* 将 Markdown 转换后的 HTML 注入到正文中 */}
      <article
        className="prose prose-foreground max-w-none"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </BlogArticleLayout>
  );
}
