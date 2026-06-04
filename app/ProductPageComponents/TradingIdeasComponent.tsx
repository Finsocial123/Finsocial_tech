import React from "react";
import { MessageSquare } from "lucide-react";
import Image from "next/image";

interface TradingCard {
  id: number;
  title: string;
  image: string;
  description: string;
  aiSuggestion: string;
  date: string;
  comments: number;
}

const tradingCards: TradingCard[] = [
  {
    id: 1,
    title: "Tesla hits closing record",
    image: "/assets/products/trading-ideas/ideas1.png",
    description:
      "There is a significant surge in options activity focusing on the $450 call strike price expiring today. While the stock price has been rising, the implied volatility of these options is decreasing.",
    aiSuggestion:
      "AI suggestion: The heavy focus on the $450 level suggests it is a critical psychological point for traders. The combination of a rising stock price and falling volatility indicates that the market expects a controlled, steady move rather than a chaotic surge.",
    date: "Oct 31",
    comments: 347,
  },
  {
    id: 2,
    title: "AAPL",
    image: "/assets/products/trading-ideas/ideas2.png",
    description:
      "Apple has just reported a record-breaking fourth quarter with revenue hitting $102.5 billion, surpassing analyst expectations. Sales for both the iPhone and its Services division set new all-time highs for the quarter. The company also provided an optimistic forecast for the upcoming holiday season, driven by strong demand for the new iPhone 17.",
    aiSuggestion:
      "AI suggestion: This is a clear bullish catalyst. Strong earnings and a confident outlook from management often lead to sustained investor interest.",
    date: "Oct 31",
    comments: 232,
  },
  {
    id: 3,
    title: "AI Boost: Nvidia Surges 1,000% in 30 Months",
    image: "/assets/products/trading-ideas/ideas3.png",
    description:
      "Nvidia is dominating the headlines with multiple major announcements. The company is reportedly investing up to $1 billion in AI startup Poolside and has unveiled a series of high-profile partnerships with companies like Palantir and Uber. This news has propelled Nvidia to a fresh record high and a $5 trillion market capitalization.",
    aiSuggestion:
      "AI suggestion: The flurry of positive news demonstrates Nvidia's relentless expansion and deepening entrenchment in the AI ecosystem. This isn't just hype; it's backed by strategic investments and collaborations.",
    date: "Oct 31",
    comments: 126,
  },
];

const TradingIdeasComponent = () => {
  return (
    <div className="min-h-screen lg:mt-20 text-white px-4 relative overflow-hidden">
      {/* Background decorative elements */}

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <h1 className="text-2xl md:text-7xl font-bold text-white leading-tight text-center mb-12">
          Trading Ideas
        </h1>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {tradingCards.map((card) => (
            <div
              key={card.id}
              className="  h-[80%] relative backdrop-blur-sm border border-white rounded-3xl top-[6rem]  hover:border-slate-600/50 transition-all duration-300 flex flex-col"
            >
              <div className="relative -top-[6rem]">
                {/* Image Section */}
                <div className="relative h-52  flex items-center justify-center p-4">
                  {/* Replace this div with your actual image */}
                  <div className="w-full h-full bg-slate-800 rounded-xl flex items-center justify-center">
                    <Image src={card.image} fill alt="Trading ideas" />
                  </div>
                  
                </div>

                {/* Content Section */}
                <div className="p-6 flex-1 flex flex-col">
                  {/* Description */}
                  <p className="text-slate-300 text-sm leading-relaxed mb-4">
                    {card.description}
                  </p>

                  {/* AI Suggestion Box */}
                  <div className="  rounded-xl mb-1  ">
                    <p className="text-slate-400 text-sm leading-relaxed">
                      <span className="text-cyan-400 font-semibold">
                        {card.aiSuggestion.split(":")[0]}:
                      </span>
                      {card.aiSuggestion.split(":")[1]}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-auto  border-t border-slate-700/50">
                    <span className="text-slate-400 text-sm">{card.date}</span>
                    <div className="flex items-center gap-2 text-slate-400">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-sm">{card.comments}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TradingIdeasComponent;
