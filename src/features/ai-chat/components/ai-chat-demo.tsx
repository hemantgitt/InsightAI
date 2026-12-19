'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/ui/loading-button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport
} from '@/components/ui/message-scroller';
import { Message, MessageAvatar, MessageContent } from '@/components/ui/message';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Marker, MarkerContent } from '@/components/ui/marker';

type ChatMessage = { id: number; role: 'user' | 'assistant'; text: string };

const SUGGESTIONS = [
  'Give me a summary',
  'What is overdue?',
  'Who is busiest?',
  'High priority tasks'
];

export function AiChatDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');

  const add = (role: ChatMessage['role'], text: string) =>
    setMessages((current) => [...current, { id: current.length, role, text }]);

  const ask = useMutation({
    mutationFn: (question: string) =>
      apiClient<{ answer: string }>('/assistant', {
        method: 'POST',
        body: JSON.stringify({ question })
      }),
    onSuccess: ({ answer }) => add('assistant', answer),
    onError: () => add('assistant', 'Sorry, I could not read your data. Please try again.')
  });

  const send = (text: string) => {
    const question = text.trim();
    if (!question || ask.isPending) return;
    add('user', question);
    setInput('');
    ask.mutate(question);
  };

  return (
    <div className='relative flex flex-1'>
      <div className='bg-card absolute inset-0 mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border'>
        <div className='flex shrink-0 items-center gap-2 border-b px-4 py-3'>
          <div className='bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg'>
            <Icons.sparkles className='size-4' />
          </div>
          <div className='min-w-0'>
            <p className='text-sm font-medium'>Workspace Assistant</p>
            <p className='text-muted-foreground text-xs'>Answers from your live tasks and team</p>
          </div>
          <Badge variant='outline' className='ml-auto'>
            Live data
          </Badge>
        </div>

        <MessageScrollerProvider defaultScrollPosition='end' scrollPreviousItemPeek={64}>
          <MessageScroller className='min-h-0 flex-1'>
            <MessageScrollerViewport>
              <MessageScrollerContent className='px-4 py-4'>
                {messages.length === 0 ? (
                  <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm'>
                    <Icons.sparkles className='size-8' />
                    <p>Ask about your tasks or team.</p>
                    <div className='flex flex-wrap justify-center gap-2'>
                      {SUGGESTIONS.map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant='outline'
                          size='sm'
                          onClick={() => send(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isUser = message.role === 'user';
                    return (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={String(message.id)}
                        scrollAnchor={isUser}
                      >
                        <Message align={isUser ? 'end' : 'start'}>
                          <MessageAvatar
                            className={cn(
                              'size-8 self-start',
                              isUser
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-primary/10 text-primary'
                            )}
                          >
                            {isUser ? (
                              <Icons.user className='size-4' />
                            ) : (
                              <Icons.sparkles className='size-4' />
                            )}
                          </MessageAvatar>
                          <MessageContent>
                            <Bubble
                              variant={isUser ? 'default' : 'muted'}
                              align={isUser ? 'end' : 'start'}
                            >
                              <BubbleContent className='whitespace-pre-wrap'>
                                {message.text}
                              </BubbleContent>
                            </Bubble>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    );
                  })
                )}

                {ask.isPending && (
                  <MessageScrollerItem messageId='pending'>
                    <Message align='start'>
                      <MessageAvatar className='bg-primary/10 text-primary size-8 self-start'>
                        <Icons.sparkles className='size-4' />
                      </MessageAvatar>
                      <MessageContent>
                        <Marker>
                          <MarkerContent className='shimmer'>Checking your data…</MarkerContent>
                        </Marker>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>

        <form
          className='flex shrink-0 items-center gap-2 border-t px-4 py-3'
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Ask about tasks or your team...'
            aria-label='Your question'
          />
          <LoadingButton type='submit' loading={ask.isPending} disabled={!input.trim()}>
            <Icons.send className='size-4' /> Send
          </LoadingButton>
        </form>
      </div>
    </div>
  );
}
