import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Copy, MessageCircle, Send, RefreshCw, X } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { BusinessCard } from '../types';
import { toast } from 'sonner@2.0.3';

interface AIMessageGeneratorProps {
  card: BusinessCard;
  onClose: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function AIMessageGenerator({ card, onClose, theme = 'dark' }: AIMessageGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [customMessage, setCustomMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const generateMessage = () => {
    setIsGenerating(true);

    // Simulate AI generation with GPT
    setTimeout(() => {
      const newMessages = [
        `안녕하세요 ${card.name}님,\n\n지난 ${new Date(card.exchangedAt).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}에 ${card.location.address}에서 뵙게 되어 반가웠습니다. ${card.company}에서 ${card.position}로 활약하고 계신 것을 알게 되어 인상 깊었습니다.\n\n${card.memo ? card.memo + '에 대해 논의하고 싶습니다.' : '조만간 다시 한번 인사드리고 싶습니다.'}\n\n좋은 하루 되세요!`,
        
        `${card.name}님, 안녕하세요!\n\n먼저 지난번 좋은 인연을 만들어주셔서 감사합니다. ${card.company}에서의 ${card.position} 역할에 대해 더 자세히 여쭤보고 싶은 것이 있어 연락드립니다.\n\n시간 되실 때 짧게라도 이야기 나눌 수 있을까요?\n\n감사합니다.`,
        
        `${card.name}님께,\n\n${card.location.address}에서 명함을 교환했던 기억이 아직도 생생합니다. ${card.memo || '함께 나눴던 이야기'} 덕분에 많은 영감을 받았습니다.\n\n혹시 관심 있으실까 싶어 연락드려요. 답변 기다리겠습니다!\n\n감사합니다.`
      ];

      setMessages(newMessages);
      setCustomMessage(newMessages[0]);
      setIsGenerating(false);
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(customMessage);
    toast.success('클립보드에 복사되었습니다');
  };

  const handleNextMessage = () => {
    const nextIndex = (currentIndex + 1) % messages.length;
    setCurrentIndex(nextIndex);
    setCustomMessage(messages[nextIndex]);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 px-4">
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold">AI 안부 문자 생성</h3>
                <p className="text-sm text-purple-100">{card.name}님께 보낼 메시지</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Card Info */}
          <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold">
              {card.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{card.name}</p>
              <p className="text-sm text-gray-600">{card.position} · {card.company}</p>
            </div>
          </div>

          {messages.length === 0 ? (
            // Generate Button
            <div className="py-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-purple-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                AI가 맞춤 메시지를 작성해드립니다
              </h4>
              <p className="text-sm text-gray-600 mb-6">
                명함 정보와 메모를 바탕으로<br />
                자연스러운 첫 인사 메시지를 생성합니다
              </p>
              <Button
                onClick={generateMessage}
                disabled={isGenerating}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    생성 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    메시지 생성하기
                  </>
                )}
              </Button>
            </div>
          ) : (
            // Message Editor
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {messages.length}개의 메시지 중 {currentIndex + 1}번째
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleNextMessage}
                  className="text-purple-600 hover:text-purple-700"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  다른 버전
                </Button>
              </div>

              <div className="relative">
                <Textarea
                  value={customMessage}
                  onChange={(e) => {
                    setCustomMessage(e.target.value);
                    setIsEditing(true);
                  }}
                  className="min-h-64 text-base leading-relaxed resize-none"
                  placeholder="메시지를 수정할 수 있습니다..."
                />
                {isEditing && (
                  <div className="absolute top-2 right-2">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      수정됨
                    </span>
                  </div>
                )}
              </div>

              {/* AI Info */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-xs text-purple-800">
                <p className="font-semibold mb-1">🤖 GPT-4o-mini로 생성됨</p>
                <p>명함 정보, 만난 장소, 메모를 바탕으로 작성된 메시지입니다. 자유롭게 수정하실 수 있습니다.</p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        {messages.length > 0 && (
          <div className="border-t border-gray-200 p-4 space-y-2 bg-white">
            <div className="flex gap-2">
              <Button
                onClick={handleCopy}
                variant="outline"
                className="flex-1 h-12"
              >
                <Copy className="w-4 h-4 mr-2" />
                복사
              </Button>
              <Button
                className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <Send className="w-4 h-4 mr-2" />
                문자 앱으로
              </Button>
            </div>
            <Button
              onClick={generateMessage}
              variant="ghost"
              className="w-full text-purple-600 hover:text-purple-700 hover:bg-purple-50"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              새로 생성하기
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}