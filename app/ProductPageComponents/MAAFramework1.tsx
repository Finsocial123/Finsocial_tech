import { ThreeDCard } from '@/components/3d-card';
import { AnimatedText } from '@/components/animated-text';
import { motion } from 'framer-motion';
import { Layers, Cpu, Sparkles, Bot, Workflow, GitMerge, BrainCircuit, Globe, Lightbulb, Users, Target, Network } from 'lucide-react';
import React from 'react';


const MAAFramework = () => { 
    
    return (
        <section className="py-12 sm:py-20 bg-muted/30 relative overflow-hidden">
          {/* Background Elements */}
          <motion.div 
            className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            transition={{ duration: 1.5 }}
          >
            <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute bottom-10 left-10 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
          </motion.div>

          <div className="container px-4 md:px-6 relative z-10">
            <motion.div
              className="mx-auto max-w-3xl text-center mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <AnimatedText
            text="The MAA Framework"
            className="text-2xl sm:text-2xl font-bold tracking-tighter md:text-2xl"
            delay={0.2}
            speed={0.04}
              />
              
              <motion.div 
            className="h-0.5 bg-gradient-to-r from-primary/0 via-primary/50 to-primary/0 mx-auto mt-4"
            initial={{ width: "0%" }}
            whileInView={{ width: "80%" }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 1 }}
              />
            </motion.div>

            <ThreeDCard className="p-6 sm:p-10 rounded-xl bg-card border border-primary/10 shadow-lg max-w-4xl mx-auto">
              <motion.div
            className="space-y-6"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
              >
            <motion.p 
              className="text-base md:text-lg text-center"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              At the heart of our products lies the MAA Framework, a transformative approach that enables our models to:
            </motion.p>
            
            <motion.ul 
              className="space-y-4 mt-6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ 
                staggerChildren: 0.2,
                delayChildren: 0.4
              }}
            >
              <motion.li 
                className="flex items-start bg-primary/5 p-4 rounded-lg"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Layers className="h-6 w-6 text-primary mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-base"><strong>Process Multiple Modalities:</strong> Seamlessly integrate text, images, audio, and structured data.</span>
              </motion.li>
              
              <motion.li 
                className="flex items-start bg-primary/5 p-4 rounded-lg"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Bot className="h-6 w-6 text-primary mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-base"><strong>Autonomous Problem Solving:</strong> Empower AI agents to develop and execute multi-step strategies.</span>
              </motion.li>
              
              <motion.li 
                className="flex items-start bg-primary/5 p-4 rounded-lg"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Globe className="h-6 w-6 text-primary mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-base"><strong>Enhanced Contextual Awareness:</strong> Deliver holistic, precise solutions to complex challenges.</span>
              </motion.li>
            </motion.ul>
            
            <motion.p 
              className="text-base md:text-lg text-center mt-6 bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent font-medium"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              The MAA Framework is the engine that powers our advanced models, ensuring they adapt to real-world demands and deliver breakthrough performance across every application.
            </motion.p>
              </motion.div>
            </ThreeDCard>
          </div>
        </section>
    );
};

export default MAAFramework;