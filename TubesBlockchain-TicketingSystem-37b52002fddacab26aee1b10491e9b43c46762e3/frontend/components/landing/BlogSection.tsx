import { Button } from '@/components/ui/button';
import { H2, H3, Lead, Muted, P } from '@/components/ui/typography';
import Image from 'next/image';

const BLOG_POSTS = [
  {
    id: 1,
    title: '6 Strategies to Find Your Conference Keynote and Other Speakers',
    desc: 'Sekarang, kamu bisa produksi tiket fisik untuk eventmu bersama Bostiketbos. Hanya perlu mengikuti beberapa langkah mudah.',
    date: '12 Mar',
    author: 'John Doe',
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 2,
    title:
      'How Successfully Used Paid Marketing to Drive Incremental Ticket Sales',
    desc: 'Sekarang, kamu bisa produksi tiket fisik untuk eventmu bersama Bostiketbos. Hanya perlu mengikuti beberapa langkah mudah.',
    date: '12 Mar',
    author: 'John Doe',
    image:
      'https://images.unsplash.com/photo-1551818255-e6e10975bc17?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 3,
    title:
      'Introducing Workspaces: Work smarter, not harder with new navigation',
    desc: 'Sekarang, kamu bisa produksi tiket fisik untuk eventmu bersama Bostiketbos. Hanya perlu mengikuti beberapa langkah mudah.',
    date: '12 Mar',
    author: 'John Doe',
    image:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1000&auto=format&fit=crop',
  },
];

export const BlogSection = () => {
  return (
    <section className="container mx-auto px-4 md:px-16 py-20 bg-[#F8F9FA] md:bg-transparent">
      <div className="text-center mb-16">
        <H2 color="primary" className="mb-4">
          Blog
        </H2>
        <Lead color="muted">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </Lead>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {BLOG_POSTS.map(post => (
          <div
            key={post.id}
            className="cursor-pointer group flex flex-col h-full"
          >
            <div className="rounded-[20px] overflow-hidden mb-6 h-60 w-full shadow-md relative">
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <H3
              color="primary"
              className="mb-3 line-clamp-2 group-hover:text-[#F5167E] transition-colors leading-tight"
            >
              {post.title}
            </H3>
            <P
              color="muted"
              className="mb-4 line-clamp-3 leading-relaxed flex-1"
              level="sm"
            >
              {post.desc}
            </P>
            <Muted className="text-[#A5A5A5] pt-2">
              {post.date} • {post.author}
            </Muted>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <Button
          variant="purpleOutline"
          shape="pill"
          className="px-10 h-14 text-lg font-bold transition-all"
        >
          Load More
        </Button>
      </div>
    </section>
  );
};
