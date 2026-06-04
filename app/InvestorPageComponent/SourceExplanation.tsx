"use client"
import { ThreeDCard } from '@/components/3d-card';
import { AnimatedText } from '@/components/animated-text';
import { motion } from 'framer-motion';
import React from 'react';

const SourceExplanation: React.FC = () => {
    return (
        <div>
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
                            text="Source Explanation"
                            className="text-3xl font-bold tracking-tighter sm:text-3xl"
                            delay={0.2}
                            speed={0.04}
                        />
                    </motion.div>

                    <ThreeDCard className="p-8 rounded-xl bg-card border-2 border-primary/10 shadow-sm max-w-5xl mx-auto">
                        <div className="space-y-6">
                            <div className="overflow-x-auto">
                                <ol className="list-decimal pl-6 space-y-6">
                                    <li>
                                        <p className="font-semibold">Global Digital Marketing Spend:</p>
                                        <p className="ml-2">Our global spend numbers are based on reputable forecasts from eMarketer, which has reported digital ad spending figures consistently reaching ~$600 billion, with projections approaching $1 trillion in the coming years.</p>
                                        
                                    </li>
                                    <li>
                                        <p className="font-semibold">Generative AI Adoption:</p>
                                        <p className="ml-2">For both global and India-specific adoption rates, we selected industry analyses like the Sequencr report and data from Exploding Topics that reflect current trends in AI deployment across enterprises.</p>
                                        
                                    </li>
                                    <li>
                                        <p className="font-semibold">Conversion Rate Improvement:</p>
                                        <p className="ml-2">The 30% conversion lift is supported by insights from LinkedIn articles by industry experts discussing predictive AI's impact on marketing campaigns.</p>
                                        
                                    </li>
                                    <li>
                                        <p className="font-semibold">ROI Enhancement:</p>
                                        <p className="ml-2">While exact percentages can vary by study, our benchmark of roughly a 25% ROI boost is derived from multiple industry reports (including insights from HubSpot, Statista, and related AI marketing analyses).</p>
                                        
                                    </li>
                                    <li>
                                        <p className="font-semibold">Market Share Opportunity:</p>
                                        <p className="ml-2">These figures are calculated based on the projected overall market sizes and a modest capture rate of 1–2% for digital marketing services, aligning with analyses from eMarketer and Statista for global data, and Expert Market Research for India.</p>
                                        
                                    </li>
                                </ol>
                                
                            </div>
                        </div>
                    </ThreeDCard>
                </div>
            </section>
            
        </div>
    );
};

export default SourceExplanation;