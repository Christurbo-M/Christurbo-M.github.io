import * as marked from 'marked';
import * as fs from 'fs';
import * as path from 'path';

// Frontmatter parsing (simple regex-based)
interface Frontmatter {
  title: string;
  date: string;
  category: string;
  excerpt?: string;
  topics?: string[];
}

function parseFrontmatter(content: string): { frontmatter: Frontmatter; body: string } {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);

  if (!frontmatterMatch) {
    throw new Error('Missing frontmatter (--- blocks)');
  }

  const frontmatterText = frontmatterMatch[1];
  const body = content.slice(frontmatterMatch[0].length);

  const frontmatter: Frontmatter = {
    title: '',
    date: '',
    category: '',
    excerpt: '',
    topics: [],
  };

  for (const line of frontmatterText.split('\n')) {
    const [key, ...valueParts] = line.split(':');
    const value = valueParts.join(':').trim();

    if (key && value) {
      switch (key.trim()) {
        case 'title':
          frontmatter.title = value.replace(/^["']|["']$/g, '');
          break;
        case 'date':
          frontmatter.date = value.replace(/^["']|["']$/g, '');
          break;
        case 'category':
          frontmatter.category = value.replace(/^["']|["']$/g, '');
          break;
        case 'excerpt':
          frontmatter.excerpt = value.replace(/^["']|["']$/g, '');
          break;
        case 'topics':
          // Parse topics as array: topics: ["tag1", "tag2"]
          const arrayMatch = value.match(/\[(.*)\]/);
          if (arrayMatch) {
            frontmatter.topics = arrayMatch[1]
              .split(',')
              .map((t) => t.trim().replace(/^["']|["']$/g, ''));
          }
          break;
      }
    }
  }

  return { frontmatter, body };
}

// Get the content directory path - works for both dev and build
// We use a path that works relative to where this module is loaded from
function getContentDir(): string {
  // 尝试多个可能的路径
  const candidates = [
    path.join(__dirname, '..', '..', 'content', 'blog'),      // .next/server/app/blog/[slug]/../../../content/blog
    path.join(__dirname, '..', '..', '..', 'content', 'blog'), // .next/server/app/blog/[slug]/../../../../content/blog
    path.join(__dirname, 'content', 'blog'),                  // .next/server/app/blog/[slug]/content/blog
    path.join(__dirname, '..', 'content', 'blog'),            // .next/server/app/blog/[slug]/../content/blog
  ];

  for (const dir of candidates) {
    if (fs.existsSync(dir)) {
      return dir;
    }
  }

  // 最后的备选：使用项目根目录
  // 在 Next.js 构建中，process.cwd() 可能不可靠，但我们可以尝试
  const cwdCandidates = [
    path.join(process.cwd(), 'src', 'content', 'blog'),
    path.join(process.cwd(), 'content', 'blog'),
  ];

  for (const dir of cwdCandidates) {
    if (fs.existsSync(dir)) {
      return dir;
    }
  }

  // 如果都失败了，返回第一个候选（虽然可能不存在）
  return candidates[0];
}

// Parse a single markdown file
export function parseMarkdownFile(filePath: string): {
  frontmatter: Frontmatter;
  html: string;
  slug: string;
} {
  const content = fs.readFileSync(filePath, 'utf-8');
  const { frontmatter, body } = parseFrontmatter(content);
  const html = marked.parse(body);
  const slug = path.basename(filePath, '.md');

  return { frontmatter, html, slug };
}

// Get all blog posts
export function getAllBlogPosts(): {
  frontmatter: Frontmatter;
  slug: string;
}[] {
  const blogDir = getContentDir();
  let files: string[] = [];

  try {
    files = fs.readdirSync(blogDir).filter((f: string) => f.endsWith('.md'));
  } catch (e) {
    console.error('Error reading blog directory:', blogDir, e);
    return [];
  }

  const posts = files
    .map((file: string) => {
      try {
        const data = parseMarkdownFile(path.join(blogDir, file));
        return {
          frontmatter: data.frontmatter,
          slug: data.slug,
        };
      } catch (e) {
        console.error(`Error parsing ${file}:`, e);
        return undefined;
      }
    })
    .filter((p): p is { frontmatter: Frontmatter; slug: string } => p !== undefined);

  // 按日期降序排序
  posts.sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime()
  );

  return posts;
}

// Get a single blog post by slug
export function getBlogPostBySlug(slug: string): {
  frontmatter: Frontmatter;
  html: string;
} | null {
  const blogDir = getContentDir();
  const filePath = path.join(blogDir, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const data = parseMarkdownFile(filePath);
    return {
      frontmatter: data.frontmatter,
      html: data.html,
    };
  } catch (e) {
    console.error(`Error parsing ${slug}.md:`, e);
    return null;
  }
}
