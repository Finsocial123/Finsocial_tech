"use client"
import { ThreeDCard } from '@/components/3d-card';
import { AnimatedText } from '@/components/animated-text';
import { motion } from 'framer-motion';
import { Server } from 'http';
import { DollarSign, CheckCircle2, BarChart4, Cloud } from 'lucide-react';
import React from 'react';

interface GlobalMarketProps {
    // Props can be defined here
}

const GlobalMarket: React.FC<GlobalMarketProps> = () => {
    return (
        <div>
            {/* Component content goes here */}
            <section className="py-16 bg-muted/30">
                <div className="container px-4 md:px-6">
                    <motion.div
                        className="mx-auto max-w-3xl text-center mb-8 sm:mb-12 px-4"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                    >
                        <AnimatedText
                            text="Global Market Potential"
                            className="text-xl sm:text-xl md:text-3xl font-bold tracking-tighter"
                            delay={0.2}
                            speed={0.04}
                        />
                        <AnimatedText
                            text="& Growth Opportunity"
                            className="text-xl sm:text-xl md:text-3xl font-bold tracking-tighter mt-1"
                            delay={0.4}
                            speed={0.04}
                        />
                        <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-muted-foreground px-2">
                            Our AI-powered marketing platform is positioned to capture significant market share in the rapidly expanding digital marketing landscape
                        </p>
                    </motion.div>

                    <div className="max-w-5xl mx-auto mb-12 px-4">
                        <ThreeDCard className="p-4 sm:p-6 rounded-xl bg-card border-2 border-primary/10 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto -mx-4 sm:mx-0">
                                <table className="w-full min-w-[640px]">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <motion.th 
                                                className="text-left py-3 sm:py-4 px-3 font-bold text-sm sm:text-lg"
                                                initial={{ opacity: 0, x: -20 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.1 }}
                                            >Metric</motion.th>
                                            <motion.th 
                                                className="text-left py-3 sm:py-4 px-3 font-bold text-sm sm:text-lg"
                                                initial={{ opacity: 0, x: -20 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.2 }}
                                            >Value</motion.th>
                                            <motion.th 
                                                className="text-left py-3 sm:py-4 px-3 font-bold text-sm sm:text-lg"
                                                initial={{ opacity: 0, x: -20 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.3 }}
                                            >Source</motion.th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <motion.tr 
                                            className="border-b border-border/50"
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.2 }}
                                            whileHover={{ backgroundColor: "rgba(var(--primary), 0.05)" }}
                                        >
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base"><strong>Global Digital Marketing Spend</strong></td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base">~$600 billion in 2025, growing at 12% CAGR; projected to reach ~$1 trillion by 2030</td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base text-muted-foreground">eMarketer report</td>
                                        </motion.tr>
                                        <motion.tr 
                                            className="border-b border-border/50"
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }}
                                            whileHover={{ backgroundColor: "rgba(var(--primary), 0.05)" }}
                                        >
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base"><strong>Generative AI Adoption</strong></td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base">50% of enterprises currently; forecast to increase to 80% by 2030</td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base text-muted-foreground">Sequencr analysis</td>
                                        </motion.tr>
                                        <motion.tr 
                                            className="border-b border-border/50"
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.4 }}
                                            whileHover={{ backgroundColor: "rgba(var(--primary), 0.05)" }}
                                        >
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base"><strong>Conversion Rate Improvement</strong></td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base">AI-driven campaigns deliver an average increase of 30% in conversion rates</td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base text-muted-foreground">LinkedIn article</td>
                                        </motion.tr>
                                        <motion.tr 
                                            className="border-b border-border/50"
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.5 }}
                                            whileHover={{ backgroundColor: "rgba(var(--primary), 0.05)" }}
                                        >
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base"><strong>ROI Enhancement</strong></td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base">Generative AI integration yields approximately 25% improvement in ROI</td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base text-muted-foreground">HubSpot, Statista</td>
                                        </motion.tr>
                                        <motion.tr 
                                            className="border-b border-border/50"
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.6 }}
                                            whileHover={{ backgroundColor: "rgba(var(--primary), 0.05)" }}
                                        >
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base"><strong>Market Share Opportunity</strong></td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base">Capturing 1–2% of the market represents a potential opportunity of ~$10–$12 billion by 2030</td>
                                            <td className="py-3 sm:py-4 px-3 text-xs sm:text-base text-muted-foreground">eMarketer, Statista</td>
                                        </motion.tr>
                                    </tbody>
                                </table>
                            </div>
                        </ThreeDCard>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            <ThreeDCard className="p-6 rounded-xl bg-card border-2 border-primary/10 shadow-sm h-full">
                                <motion.div
                                    className="mb-4 rounded-full bg-primary/10 p-3 w-fit"
                                    whileHover={{ rotate: 5, scale: 1.1 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                >
                                    <BarChart4 className="h-6 w-6 text-primary" />
                                </motion.div>
                                <h3 className="text-xl font-bold mb-4">Market Growth Trajectory</h3>
                                <p className="text-muted-foreground mb-4">
                                    The digital marketing landscape is experiencing unprecedented growth, with AI-driven technologies leading the transformation.
                                </p>
                                <div className="mt-4 pt-4 border-t border-border"></div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm">Current Market</span>
                                        <span className="text-sm font-medium">$600B</span>
                                    </div>
                                    <div className="w-full bg-primary/10 rounded-full h-2.5">
                                        <motion.div 
                                            className="bg-primary h-2.5 rounded-full" 
                                            initial={{ width: "0%" }}
                                            whileInView={{ width: "60%" }}
                                            transition={{ duration: 1, delay: 0.2 }}
                                        ></motion.div>
                                    </div>
                                    <div className="flex items-center justify-between mb-2 mt-4">
                                        <span className="text-sm">2030 Projection</span>
                                        <span className="text-sm font-medium">$1T</span>
                                    </div>
                                    <div className="w-full bg-primary/10 rounded-full h-2.5">
                                        <motion.div 
                                            className="bg-primary h-2.5 rounded-full" 
                                            initial={{ width: "0%" }}
                                            whileInView={{ width: "100%" }}
                                            transition={{ duration: 1.2, delay: 0.4 }}
                                        ></motion.div>
                                    </div>
                            </ThreeDCard>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <ThreeDCard className="p-6 rounded-xl bg-card border-2 border-primary/10 shadow-sm h-full">
                                <motion.div
                                    className="mb-4 rounded-full bg-primary/10 p-3 w-fit"
                                    whileHover={{ rotate: 5, scale: 1.1 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                >
                                    <DollarSign className="h-6 w-6 text-primary" />
                                </motion.div>
                                <h3 className="text-xl font-bold mb-4">AI-Driven Opportunity</h3>
                                <p className="text-muted-foreground mb-4">
                                    Our AI solutions are positioned to revolutionize marketing effectiveness with measurable improvements in key performance indicators.
                                </p>
                                <div className="grid grid-cols-2 gap-4 mt-4">
                                    <motion.div 
                                        className="p-4 rounded-lg bg-primary/5 text-center"
                                        whileHover={{ y: -5, backgroundColor: "rgba(var(--primary), 0.1)" }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <span className="text-2xl font-bold text-primary">30%</span>
                                        <p className="text-xs mt-1">Conversion Rate Improvement</p>
                                    </motion.div>
                                    <motion.div 
                                        className="p-4 rounded-lg bg-primary/5 text-center"
                                        whileHover={{ y: -5, backgroundColor: "rgba(var(--primary), 0.1)" }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <span className="text-2xl font-bold text-primary">25%</span>
                                        <p className="text-xs mt-1">ROI Enhancement</p>
                                    </motion.div>
                                    <motion.div 
                                        className="p-4 rounded-lg bg-primary/5 text-center"
                                        whileHover={{ y: -5, backgroundColor: "rgba(var(--primary), 0.1)" }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <span className="text-2xl font-bold text-primary">80%</span>
                                        <p className="text-xs mt-1">AI Adoption by 2030</p>
                                    </motion.div>
                                    <motion.div 
                                        className="p-4 rounded-lg bg-primary/5 text-center"
                                        whileHover={{ y: -5, backgroundColor: "rgba(var(--primary), 0.1)" }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <span className="text-2xl font-bold text-primary">$12B</span>
                                        <p className="text-xs mt-1">Market Share Potential</p>
                                    </motion.div>
                                </div>
                            </ThreeDCard>
                        </motion.div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default GlobalMarket;