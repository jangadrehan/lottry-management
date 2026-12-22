import Hero from "../components/Hero";
import FoodSlider from "../components/Foodslider";
import StatsStrip from "../components/Statsstrip";
import About from "../components/About";
import Gallery from "../components/Gallery";
import Brands from "../components/Brands";
import ImageSlider from "../components/Imageslider";
import Contact from "../components/Contact";

export default function HomePage() {
    return (
        <>
            <Hero />
            <StatsStrip />
            <FoodSlider />
            <About />
            <Gallery />
            <Brands />
            <ImageSlider />
            <Contact />
        </>
    );
}