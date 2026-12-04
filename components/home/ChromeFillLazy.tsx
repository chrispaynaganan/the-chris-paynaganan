"use client";

import dynamic from "next/dynamic";

/** Loads the WebGPU shader only in the browser. */
export const ChromeFillLazy = dynamic(() => import("./ChromeFill"), { ssr: false });
