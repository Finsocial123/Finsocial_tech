import { motion } from 'framer-motion';

interface LanguageCardProps {
  language: string;
  nativeName: string;
  flagEmoji: string;
  index: number;
  onClick: () => void;
  isPlaying: boolean;
}

export function LanguageCard({ language, nativeName, flagEmoji, index, onClick }: LanguageCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="p-6 rounded-xl border bg-card cursor-pointer"
      onClick={onClick}
    >
      <div className="text-4xl mb-2">{flagEmoji}</div>
      <h3 className="text-xl font-semibold">{nativeName}</h3>
      <p className="text-muted-foreground text-sm">{language}</p>
    </motion.div>
  )
}
