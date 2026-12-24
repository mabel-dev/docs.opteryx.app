import React from "react";
import TopNav from "./components/TopNav";
import Hero from "./components/Hero";
import Footer from "./components/Footer";
import { withCanonical } from "@/app/lib/pageMetadata";

export const metadata = withCanonical({}, "/");

export default function Page() {
  return (
    <>
      <TopNav />
      <Hero />
      <Footer />
    </>
  );
}
