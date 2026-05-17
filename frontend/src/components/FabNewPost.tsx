import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FAB_NEW_POST } from '../layout';

export function FabNewPost({ className }: { className?: string }) {
  return (
    <Link
      aria-label="게시글 등록"
      className={className ? `${FAB_NEW_POST} ${className}` : FAB_NEW_POST}
      to="/posts/new"
    >
      <Plus aria-hidden="true" className="size-8 md:size-10" strokeWidth={2.4} />
    </Link>
  );
}
