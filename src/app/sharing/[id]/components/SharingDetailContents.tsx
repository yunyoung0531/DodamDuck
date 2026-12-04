'use client';

import { useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { LikeButton } from '@/components/common/LikeButton';
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { LoadingButton } from '@/components/common/LoadingButton';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { getErrorMessage, isNotFoundError } from '@/libs/error-message';
import { POST_IMAGE_FALLBACK } from '@/libs/image-utils';
import { CommentSection } from '@/components/common/CommentSection';
import { PostAuthor } from '@/components/common/PostAuthor';
import { DeletePostButton } from '@/components/common/DeletePostButton';
import {
  useSharingDetail,
  useDeleteSharingPost,
  useAddSharingComment,
  useDeleteSharingComment,
  useIncrementSharingViewCount,
} from '@/services/sharing/useSharing';
import { useCreateChatRoom } from '@/services/chat/useChat';
import { useUser } from '@/services/auth/useUser';

export default function SharingDetailContents() {
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);
  const router = useRouter();
  const { user } = useUser();
  const hasIncremented = useRef(false);

  const { data, isLoading, isError, error, refetch } = useSharingDetail(postId);
  const deleteMutation = useDeleteSharingPost();
  const deleteCommentMutation = useDeleteSharingComment(postId);
  const commentMutation = useAddSharingComment();
  const createChatRoom = useCreateChatRoom();
  const { mutate: incrementView } = useIncrementSharingViewCount();

  useEffect(() => {
    if (!hasIncremented.current) {
      hasIncremented.current = true;
      incrementView(postId);
    }
  }, [postId, incrementView]);

  if (isLoading) {
    return <LoadingState height="lg" />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={isNotFoundError(error) ? undefined : () => refetch()}
      />
    );
  }

  const { post, comments } = data;
  const isAuthor = user?.id === post.user_id;

  function handleDelete() {
    if (!user) return;
    deleteMutation.mutate(postId, {
      onSuccess: () => router.push('/sharing'),
    });
  }

  function handleComment(content: string) {
    if (!user) return;
    commentMutation.mutate({ postId, content });
  }

  function handleChat() {
    if (!user) return;
    createChatRoom.mutate(
      { postId, otherUserId: post.user_id },
      { onSuccess: () => router.push('/chat') }
    );
  }

  return (
    <div className="flex justify-center px-4 py-10">
      <div className="w-full max-w-4xl">
        <Card>
          <CardHeader className="border-b border-gray-200 p-4">
            <p className="font-semibold">교환 &amp; 나눔 게시판</p>
          </CardHeader>

          <CardContent className="p-6">
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="flex flex-col gap-4 md:w-1/2">
                <div className="relative aspect-square overflow-hidden rounded-md">
                  <Image
                    src={post.image_url || POST_IMAGE_FALLBACK}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 896px) 448px, (min-width: 768px) 50vw, 100vw"
                  />
                </div>

                <PostAuthor
                  displayName={post.profiles.display_name}
                  profileUrl={post.profiles.profile_url}
                  createdAt={post.created_at}
                  detail={post.location}
                />

                {user && !isAuthor && (
                  <LoadingButton
                    onClick={handleChat}
                    loading={createChatRoom.isPending}
                  >
                    <MessageCircle size={16} />
                    채팅하기
                  </LoadingButton>
                )}
              </div>

              <Separator orientation="vertical" className="hidden md:block" />

              <div className="flex flex-1 flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-xl font-bold">
                      {post.title}
                    </h3>
                    {isAuthor && (
                      <DeletePostButton
                        onConfirm={handleDelete}
                        isLoading={deleteMutation.isPending}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">
                      조회 {post.views}
                    </p>
                    <LikeButton postId={post.id} likeCount={post.like_count} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{post.exchange_option}</Badge>
                    <Badge variant="outline">{post.category}</Badge>
                  </div>
                </div>

                <p className="whitespace-pre-wrap">{post.content}</p>

                <div className="py-2">
                  <Separator />
                </div>

                <CommentSection
                  comments={comments}
                  isLoggedIn={!!user}
                  onSubmit={handleComment}
                  isSubmitting={commentMutation.isPending}
                  onDelete={(commentId) =>
                    deleteCommentMutation.mutate(commentId)
                  }
                  currentUserId={user?.id}
                  isDeletingId={
                    deleteCommentMutation.isPending
                      ? (deleteCommentMutation.variables ?? null)
                      : null
                  }
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="border-t border-gray-200 p-4">
            <Link
              href="/sharing"
              className="text-sm text-muted-foreground hover:underline"
            >
              교환/나눔 게시글 목록보기
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
