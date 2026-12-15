import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { Mail, MessageCircle, Send, X } from 'lucide-react';
import { SHOP_CONTACT } from '../data/products';
import { TranslationBundle } from '../i18n/translations';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { SupportMessage } from '../types/shop';

interface SupportChatWidgetProps {
  user: User | null;
  authReady: boolean;
  t: TranslationBundle;
}

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  user,
  authReady,
  t,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<SupportMessage[]>([
    {
      messageId: 'welcome',
      chatId: 'local',
      senderUid: 'support',
      senderRole: 'support',
      text: t.chat.welcomeMsg,
    },
  ]);

  const chatId = user ? `chat_${user.uid}` : null;

  useEffect(() => {
    if (!authReady || !user || !chatId) return;
    const path = `supportChats/${chatId}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(40));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setMessages([
            {
              messageId: 'welcome',
              chatId,
              senderUid: 'support',
              senderRole: 'support',
              text: t.chat.welcomeMsg,
            },
          ]);
          return;
        }
        const loaded: SupportMessage[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            messageId: data.messageId,
            chatId: data.chatId,
            senderUid: data.senderUid,
            senderRole: data.senderRole,
            text: data.text,
          };
        });
        setMessages(loaded);
      },
      (err) => {
        // Ignore if parent chat doc hasn't been created yet
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.LIST, path);
        }
      }
    );

    return unsubscribe;
  }, [authReady, user, chatId, t.chat.welcomeMsg]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');

    if (!user || !chatId) {
      const userMsg: SupportMessage = {
        messageId: `local_${Date.now()}`,
        chatId: 'local',
        senderUid: 'guest',
        senderRole: 'customer',
        text: trimmed,
      };
      const replyMsg: SupportMessage = {
        messageId: `reply_${Date.now()}`,
        chatId: 'local',
        senderUid: 'support',
        senderRole: 'support',
        text: t.chat.autoReply,
      };
      setMessages((prev) => [...prev, userMsg, replyMsg]);
      return;
    }

    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'supportChats', chatId),
        {
          chatId,
          userId: user.uid,
          customerName: (user.displayName || 'Kunde').slice(0, 120),
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      batch.set(doc(db, `supportChats/${chatId}/messages`, msgId), {
        messageId: msgId,
        chatId,
        senderUid: user.uid,
        senderRole: 'customer',
        text: trimmed.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `supportChats/${chatId}/messages/${msgId}`);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#64765F] text-[#FDFBF7] text-sm font-medium shadow-md hover:bg-[#566752] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{t.chat.openButton}</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-[#FAF6EE] border border-[#DFD5C5] rounded-2xl shadow-xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#EFE8DC] border-b border-[#DFD5C5] flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#4D4237]">
                {t.chat.title}
              </h3>
              <p className="text-[11px] text-[#786B5D]">{t.chat.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Chat schließen"
              className="p-1.5 rounded-lg text-[#786B5D] hover:text-[#4D4237]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Direct WhatsApp & Email links */}
          <div className="px-4 py-2.5 bg-[#FDFBF7] border-b border-[#EFE7D8] flex flex-wrap gap-2">
            <a
              href={SHOP_CONTACT.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EAE1D2] text-[#4D4237] hover:bg-[#DFD3BF] whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#64765F]" />
              <span>{t.chat.whatsappDirect}</span>
            </a>
            <a
              href={`mailto:${SHOP_CONTACT.email}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#EAE1D2] text-[#4D4237] hover:bg-[#DFD3BF] whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-[#64765F]" />
              <span className="truncate">{t.chat.emailDirect}</span>
            </a>
          </div>

          {/* Messages */}
          <div className="p-4 h-64 overflow-y-auto space-y-3 bg-[#F6F1E7]">
            {messages.map((m) => (
              <div
                key={m.messageId}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.senderRole === 'customer'
                    ? 'ml-auto bg-[#64765F] text-[#FDFBF7]'
                    : 'mr-auto bg-[#FDFBF7] border border-[#DFD5C5] text-[#4D4237]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-[#FDFBF7] border-t border-[#E5DCCB] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              className="flex-1 px-3 py-2 text-xs bg-[#F6F1E7] border border-[#DFD5C5] rounded-xl text-[#4D4237] placeholder:text-[#A39686] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t.chat.send}
              className="p-2 rounded-xl bg-[#64765F] text-[#FDFBF7] hover:bg-[#566752] transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
