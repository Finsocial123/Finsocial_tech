"use client";
import React from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

const ChatNativeTrading = () => {
  const textingTime = 1;
  const phone = useRef<HTMLDivElement | null>(null);

  useGSAP(() => {
    const texts = phone.current?.querySelectorAll(".text");

    if (texts) {
      gsap.fromTo(
        texts,
        {
          opacity: 0,
        },
        {
          opacity: 1,
          stagger: textingTime,
          delay: textingTime,
          repeat: -1,
          repeatDelay: textingTime,
        }
      );
    }
  }, []);

  return (
    <div className="w-full h-full mt-28 lg:mt-0 max-w-md mx-auto grid place-items-center">
      <div
        ref={phone}
        className=" md:w-[19rem] md:h-[32.4rem]  md:text-[11px] w-[16rem] h-[28.8rem] text-[7px] font-semibold max-w-[20rem]  aspect-[1/1.8] p-[5%] pt-[10%] md:p-[8%] md:pt-[10%] flex flex-col gap-4 bg-[url('/assets/Landing/features/mobile.png')] bg-contain bg-no-repeat "
      >
        <div className="text  bg-blue-800 inline-block rounded-md w-fit self-end">
          <p className="p-2">What's the price of BTC right now?</p>
        </div>
        <div className="text w-fit bg-white text-black  inline-block rounded-md">
          <p className="p-2">Bitcoin is currently trading at $47,230.</p>
        </div>
        <div className="text w-fit self-end bg-blue-800 inline-block rounded-md">
          <p className="p-2">Okay, buy 0.5 BTC</p>
        </div>
        <div className="text  bg-white text-black inline-block rounded-md w-[80%]">
          <p className="p-2">Confirm purchase of 0.5 BTC = $23,615?</p>
        </div>
        <div className="text w-fit self-end bg-blue-800 inline-block rounded-md">
          <p className="p-2">Yes, confirm trade.</p>
        </div>
        <div className="text w-fit bg-white text-black inline-block rounded-md">
          <p className="p-2">Trade executed successfully.</p>
        </div>
        <div className="text w-fit self-end bg-blue-800 inline-block rounded-md">
          <p className="p-2">Show my portfolio summary.</p>
        </div>
        <div className="text w-[80%] bg-black text-black inline-block rounded-md">
          <img src="/assets/Landing/features/mobile-message.png" alt="" />
        </div>
      </div>
    </div>
  );
};

export default ChatNativeTrading;
