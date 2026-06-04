"use client"
import { ThreeDCard } from '@/components/3d-card';
import { AnimatedText } from '@/components/animated-text';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import React from 'react';

const IndiaFocused: React.FC = () => {
    return (
        <section className="py-16">
            <div className="container px-4 md:px-6">
            <motion.div
                className="mx-auto max-w-3xl text-center mb-12"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8 }}
            >
                <AnimatedText
                text="India-Focused Market Potential "
                className="text-xl font-bold tracking-tighter sm:text-xl md:text-3xl"
                delay={0.2}
                speed={0.04}
                />

                <AnimatedText
                text=" & Growth Opportunity"
                className="text-xl font-bold tracking-tighter sm:text-xl md:text-3xl"
                delay={0.2}
                speed={0.04}
                />
            </motion.div>

            <ThreeDCard className="p-8 rounded-xl bg-card border-2 border-primary/10 shadow-sm max-w-5xl mx-auto">
                <div className="space-y-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                        <th className="py-3 px-4 font-semibold">Metric</th>
                        <th className="py-3 px-4 font-semibold">Value</th>
                        <th className="py-3 px-4 font-semibold">Source</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b">
                        <td className="py-3 px-4">India Digital Marketing Spend</td>
                        <td className="py-3 px-4">~$30 billion in 2025, growing at 15% CAGR; projected to reach ~$50 billion by 2030</td>
                        <td className="py-3 px-4">Expert Market Research on India digital marketing growth</td>
                        </tr>
                        <tr className="border-b">
                        <td className="py-3 px-4">Generative AI Adoption in India</td>
                        <td className="py-3 px-4">Approximately 30% of enterprises currently; forecast to increase to 60% by 2030</td>
                        <td className="py-3 px-4">Exploding Topics & related industry surveys on AI adoption in India</td>
                        </tr>
                        <tr className="border-b">
                        <td className="py-3 px-4">Conversion Rate Improvement</td>
                        <td className="py-3 px-4">AI-driven campaigns deliver an average increase of 30% in conversion rates</td>
                        <td className="py-3 px-4">Same as global studies</td>
                        </tr>
                        <tr className="border-b">
                        <td className="py-3 px-4">ROI Enhancement</td>
                        <td className="py-3 px-4">Generative AI integration yields approximately 25% improvement in ROI</td>
                        <td className="py-3 px-4">Comparable industry benchmarks from global studies</td>
                        </tr>
                        <tr>
                        <td className="py-3 px-4">Market Share Opportunity</td>
                        <td className="py-3 px-4">Capturing 1–2% of the market represents a potential opportunity of ~$500M to ~$1B by 2030</td>
                        <td className="py-3 px-4">Derived from India market size projections</td>
                        </tr>
                    </tbody>
                    </table>
                </div>
                </div>
            </ThreeDCard>
            </div>
        </section>
    )
};

export default IndiaFocused;