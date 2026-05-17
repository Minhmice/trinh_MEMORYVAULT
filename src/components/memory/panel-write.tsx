"use client";



import { useRef, useEffect, useState } from "react";

import { ChevronRight } from "lucide-react";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { Button } from "@/components/ui/button";

import { MemoryTextarea } from "@/components/memory/memory-field";

import { useMemoryFunnel } from "@/components/memory/funnel-provider";

import { writeCopy } from "@/lib/mock";

import { cn } from "@/lib/utils";



export function PanelWrite() {

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isFocused, setIsFocused] = useState(false);

  const reducedMotion = useReducedMotion();

  const {

    fields,

    updateField,

    saveStatus,

    saveError,

    isReady,

    showDraftSaved,

    messageError,

    clearMessageError,

    markMessageTyped,

    registerWriteFieldRef,

    continueFromWrite,

  } = useMemoryFunnel();



  const isEmpty = fields.message.trim().length === 0;

  const showEmptyOverlay = isEmpty && !isFocused;



  useEffect(() => {

    registerWriteFieldRef(textareaRef);

  }, [registerWriteFieldRef]);



  function handleMessageChange(value: string) {

    if (value.length > 0) markMessageTyped();

    if (messageError) clearMessageError();

    updateField("message", value);

  }



  const draftLabel =

    saveStatus === "saving"

      ? "Đang lưu…"

      : saveStatus === "saved"

        ? "Đã lưu nháp"

        : saveStatus === "error"

          ? (saveError ?? "Lỗi lưu")

          : null;



  return (

    <motion.div

      className="mx-auto flex h-full w-full max-w-3xl flex-col justify-center px-1"

      initial={reducedMotion ? false : { opacity: 0, y: 12 }}

      animate={{ opacity: 1, y: 0 }}

      transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}

    >

      <h2 className="mb-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">

        {writeCopy.heading}

      </h2>



      <motion.div

        className="mb-2 flex min-h-5 justify-end"

        initial={reducedMotion ? false : { opacity: 0 }}

        animate={{ opacity: 1 }}

        transition={{ duration: reducedMotion ? 0 : 0.3, delay: 0.08 }}

      >

        {showDraftSaved && draftLabel ? (

          <span

            className={cn(

              "flex items-center gap-1.5 text-xs",

              saveStatus === "error"

                ? "text-destructive"

                : "text-muted-foreground",

            )}

            role="status"

            aria-live="polite"

          >

            {draftLabel}

          </span>

        ) : null}

      </motion.div>



      <motion.div

        className={cn(

          "memory-letter-surface relative rounded-2xl border p-3 transition-[box-shadow,border-color] duration-300",

          messageError ? "border-destructive/50" : "border-border/60",

        )}

        initial={reducedMotion ? false : { opacity: 0, y: 10 }}

        animate={{ opacity: 1, y: 0 }}

        transition={{ duration: reducedMotion ? 0 : 0.4, delay: 0.1 }}

      >

        <AnimatePresence>

          {showEmptyOverlay ? (

            <motion.div

              key="write-empty-overlay"

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              transition={{ duration: reducedMotion ? 0 : 0.2 }}

              className="pointer-events-none absolute inset-3 z-0 flex items-center justify-center px-4 text-center"

              aria-hidden

            >

              <p className="memory-write-placeholder max-w-md text-base leading-relaxed sm:text-lg">

                {writeCopy.emptyPlaceholder}

              </p>

            </motion.div>

          ) : null}

        </AnimatePresence>



        <MemoryTextarea

          ref={textareaRef}

          id="funnel-message"

          name="message"

          value={fields.message}

          onChange={(e) => handleMessageChange(e.target.value)}

          onFocus={() => setIsFocused(true)}

          onBlur={() => setIsFocused(false)}

          disabled={!isReady}

          placeholder=""

          aria-label={writeCopy.messageAriaLabel}

          aria-invalid={messageError ? true : undefined}

          aria-describedby={messageError ? "funnel-message-error" : undefined}

          data-lenis-prevent

          surfaceClassName="!bg-transparent !shadow-none"

          className={cn(

            "relative z-10 min-h-[240px] bg-transparent text-base leading-[1.75] md:min-h-[300px] md:text-lg",

            showEmptyOverlay && "placeholder:text-transparent",

          )}

        />

      </motion.div>



      {messageError ? (

        <p

          id="funnel-message-error"

          className="mt-2 text-sm text-destructive"

          role="alert"

        >

          {messageError}

        </p>

      ) : null}



      <motion.div

        className="mt-8 flex justify-end"

        initial={reducedMotion ? false : { opacity: 0, y: 8 }}

        animate={{ opacity: 1, y: 0 }}

        transition={{ duration: reducedMotion ? 0 : 0.35, delay: 0.05 }}

      >

        <Button

          type="button"

          size="lg"

          className="h-12 gap-1 px-8 font-semibold"

          onClick={continueFromWrite}

        >

          {writeCopy.continue}

          <ChevronRight className="size-5" aria-hidden />

        </Button>

      </motion.div>

    </motion.div>

  );

}


