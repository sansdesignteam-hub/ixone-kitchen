import Chrome from "@/components/Chrome";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Hero from "@/components/Hero";
import Philosophy from "@/components/Philosophy";
import Gallery from "@/components/Gallery";
import Collections from "@/components/Collections";
import Feature from "@/components/Feature";
import Reviews from "@/components/Reviews";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <Chrome>
      <Preloader />
      <Cursor />
      <SmoothScroll />
      <Hero />
      <main>
        <Philosophy />
        <Gallery />
        <Collections />
        <Feature />
        <Reviews />
      </main>
      <Footer />
    </Chrome>
  );
}
