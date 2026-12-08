import { useMemo } from 'react';

import { fixture } from '@screens/fixture';

type Chat = { match: string; messages: unknown[] };

const noop = () => {};
const none = async () => {};

export function useSkillConversation() {
  return { data: { conversation: null }, isLoading: false, isError: false };
}

export function useVivaChat(options: { agent?: string; skill?: string; conversationId?: string; initialMessages?: unknown[] }) {
  const chats = (fixture().vivaChats as Chat[] | undefined) ?? [];
  const hit = chats.find((chat) => chat.match === options.skill) ?? chats.find((chat) => chat.match === options.agent);
  const messages = useMemo(() => hit?.messages ?? options.initialMessages ?? [], [hit, options.initialMessages]);
  return {
    messages,
    status: 'ready' as const,
    error: undefined,
    sendMessage: none,
    stop: none,
    regenerate: none,
    clearError: noop,
    setMessages: noop,
    resumeStream: none,
    addToolResult: none,
    addToolOutput: none,
    addToolApprovalResponse: none,
    id: options.conversationId ?? 'chat',
    conversationId: options.conversationId,
    planLimit: null,
    upsell: null,
  };
}
