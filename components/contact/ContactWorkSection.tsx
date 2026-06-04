"use client";

import { RefObject } from "react";
import ContactFormPanel from "./ContactFormPanel";
import ContactInfoPanel from "./ContactInfoPanel";

interface ContactWorkSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
}

export default function ContactWorkSection({ sectionRef }: ContactWorkSectionProps) {
  return (
    <section
      ref={sectionRef}
      className="work_section relative"
      data-work="section"
    >
      <div className="work_container relative">
        <article className="work_item relative w-full flex" data-work="item">
          <div
            className="work_item-container relative w-full min-h-[auto] lg:min-h-screen"
            data-work="item-container"
          >
            <div
              className="work_item-background absolute inset-0 glass-bg rounded-none lg:rounded-[32px]"
              data-work="item-background"
            />

            <div className="work_item-wrapper relative z-10 w-full px-4 sm:px-6 md:px-8 lg:px-10 pt-20 pb-10 sm:pb-14 lg:py-20 flex flex-col lg:flex-row justify-between items-start gap-6 sm:gap-8 lg:gap-12">
              <ContactFormPanel />
              <ContactInfoPanel />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}