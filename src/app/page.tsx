"use client";

import React from "react";
import { Web3HeroAnimated } from "@/frontend/components/ui/animated-web3-landing-page";
import GrowthStory from "@/frontend/components/sections/WhatWeEngineer";
import TextMarquee from "@/frontend/components/sections/TextMarquee";
import Services from "@/frontend/components/sections/Services";
import { motion } from "framer-motion";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

import { Mail, Phone, MapPin, Clock } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="bg-transparent text-white overflow-x-hidden min-h-screen relative">
      <WebGLShader />
      {/* 1. HERO (Landing page - kept exactly the same) */}
      <div id="home">
        <Web3HeroAnimated />
      </div>

      {/* INFINITY TEXT MARQUEE */}
      <TextMarquee />

      {/* 2. OUR GROWTH STORY */}
      <div id="growthstory">
        <GrowthStory />
      </div>

      {/* 3. CORE DOMAINS */}
      <div id="services">
        <Services />
      </div>



      {/* 8. CONTACT SECTION */}
      <section id="contact" className="relative w-full py-16 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 bg-[#06070c]/80 backdrop-blur-sm font-[family-name:var(--font-heading)] border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-10 md:mb-20"
          >
            <span className="inline-block px-4 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.25em] text-indigo-300 border border-indigo-400/25 bg-indigo-400/[0.06] rounded-full mb-5 md:mb-8">
              Get In Touch
            </span>
            <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-0.02em] leading-[1.18] sm:leading-[1.15] pb-2 bg-gradient-to-br from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
              Got a Project Idea? We'll Build It.
            </h2>
            <p className="mt-4 md:mt-8 text-[15px] sm:text-xl md:text-2xl text-zinc-400 max-w-3xl mx-auto leading-relaxed font-[family-name:var(--font-body)]">
              Have a final-year project idea or need production-grade help? Reach out — we&apos;re here to make it happen.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-16">
            {/* Left: Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="space-y-5 md:space-y-8 text-left"
            >
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.15 }}
                className="flex items-start gap-3.5 sm:gap-5"
              >
                <div className="p-2.5 sm:p-3 bg-[#0b0c14] border border-white/10 rounded-xl text-indigo-300/85 shrink-0">
                  <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-xl font-bold text-white mb-0.5 sm:mb-1">Email</h3>
                  <a href="mailto:rishichowdary2099@gmail.com" className="text-sm sm:text-lg text-zinc-400 font-[family-name:var(--font-body)] hover:text-white transition-colors break-all sm:break-normal">
                    rishichowdary2099@gmail.com
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="flex items-start gap-3.5 sm:gap-5"
              >
                <div className="p-2.5 sm:p-3 bg-[#0b0c14] border border-white/10 rounded-xl text-indigo-300/85 shrink-0">
                  <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-xl font-bold text-white mb-0.5 sm:mb-1">WhatsApp / Phone</h3>
                  <p className="text-sm sm:text-lg text-zinc-400 font-[family-name:var(--font-body)]">+91 8328465473</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="flex items-start gap-3.5 sm:gap-5"
              >
                <div className="p-2.5 sm:p-3 bg-[#0b0c14] border border-white/10 rounded-xl text-indigo-300/85 shrink-0">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-xl font-bold text-white mb-0.5 sm:mb-1">Location</h3>
                  <p className="text-sm sm:text-lg text-zinc-400 font-[family-name:var(--font-body)]">Guntur, Andhra Pradesh, India</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="flex items-start gap-3.5 sm:gap-5"
              >
                <div className="p-2.5 sm:p-3 bg-[#0b0c14] border border-white/10 rounded-xl text-indigo-300/85 shrink-0">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-xl font-bold text-white mb-0.5 sm:mb-1">Working Hours</h3>
                  <p className="text-sm sm:text-lg text-zinc-400 font-[family-name:var(--font-body)]">Monday – Saturday | 9:00 AM – 8:00 PM</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right: Project Intake CTA Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full relative"
            >
              <div className="relative overflow-hidden bg-white/[0.04] backdrop-blur-2xl border border-white/15 rounded-2xl p-5 sm:p-8 md:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] text-left flex flex-col justify-center h-full">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-indigo-400/[0.04]" />
                <h3 className="relative z-10 text-xl sm:text-3xl font-bold text-white mb-2.5 sm:mb-4">Start Your Project</h3>
                <p className="relative z-10 text-sm sm:text-lg text-zinc-400 font-[family-name:var(--font-body)] mb-5 sm:mb-10 leading-relaxed">
                  Have an idea for a final-year project or a real-world software system?<br />
                  Submit your project request and our engineering team will review it and contact you with the next steps.
                </p>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative z-10 w-full"
                >
                  <Link
                    href="/start-project"
                    className="w-full inline-block text-center py-3.5 sm:py-5 bg-white text-black font-bold text-sm sm:text-lg rounded-full sm:rounded-[2rem] hover:bg-zinc-200 shadow-xl shadow-white/5 transition-all cursor-pointer"
                  >
                    Start Your Project Now
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

    </div>
  );
}