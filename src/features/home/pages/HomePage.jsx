import React from "react";
import { useProperties } from "../../../hooks/useProperties";
import HomeHero from "../components/HomeHero";
import FeaturedProperties from "../components/FeaturedProperties";
import HomeNews from "../components/HomeNews";
import AgencyLogosCarousel from "../components/AgencyLogosCarousel";
import HomeCTA from "../components/HomeCTA";

/** Portada (3.2): buscar primero; después destacadas, inmobiliarias, noticias y publicar. */
export default function HomePage() {
  const { data: properties, loading, error } = useProperties();

  return (
    <div className="flex flex-col">
      <HomeHero />
      <FeaturedProperties properties={properties} loading={loading} error={error} />
      <AgencyLogosCarousel />
      <HomeNews />
      <HomeCTA />
    </div>
  );
}
