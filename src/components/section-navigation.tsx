'use client';

interface Section {
  id: string;
  number: string;
  title: string;
}

interface SectionNavigationProps {
  sections: Section[];
  activeSection?: string;
}

export default function SectionNavigation({ sections, activeSection }: SectionNavigationProps) {
  return (
    <div className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex gap-8 overflow-x-auto">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`flex items-center gap-3 text-sm font-medium whitespace-nowrap transition-colors ${
                activeSection === section.id
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="font-mono text-xs text-muted-foreground">{section.number}</span>
              <span>{section.title}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
