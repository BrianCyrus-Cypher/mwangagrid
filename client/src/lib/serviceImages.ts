import fiberInternetImg from "@/assets/images/service_fiber_internet_1796750511150.jpg";
import cctvSecurityImg from "@/assets/images/service_cctv_security_1796750510562.jpg";
import solarArrayImg from "@/assets/images/service_solar_array_1796750511735.jpg";
import networkRackImg from "@/assets/images/service_network_rack_1796750526330.jpg";
import itSupportImg from "@/assets/images/service_it_support_1796750512750.jpg";
import hybridSolarImg from "@/assets/images/service_package_hybrid_solar_1796751333118.jpg";
import ptzCctvImg from "@/assets/images/product_ptz_turret_cctv_1796751332811.jpg";
import bulletDomeCctvImg from "@/assets/images/product_bullet_dome_cctv_1796751333164.jpg";
import merakiFirewallImg from "@/assets/images/product_meraki_firewall_1796751332492.jpg";
import fiberOntImg from "@/assets/images/product_fiber_ont_router_1796751332681.jpg";
import cablingImg from "@/assets/images/product_cat6_fiber_cables_1796751333593.jpg";

export const SERVICE_CATEGORY_IMAGES: Record<string, string> = {
  internet: fiberInternetImg,
  fiber: fiberInternetImg,
  security: cctvSecurityImg,
  cctv: cctvSecurityImg,
  solar: solarArrayImg,
  networking: networkRackImg,
  network: networkRackImg,
  support: itSupportImg,
};

export function getServiceImage(service: {
  serviceType?: string | null;
  category?: string | null;
  name?: string | null;
}): string {
  const key = (
    service.serviceType ||
    service.category ||
    service.name ||
    ""
  ).toLowerCase();

  if (key.includes("cctv") || key.includes("security") || key.includes("camera")) {
    return cctvSecurityImg;
  }
  if (key.includes("solar") || key.includes("energy") || key.includes("power")) {
    return solarArrayImg;
  }
  if (key.includes("internet") || key.includes("fiber") || key.includes("home")) {
    return fiberInternetImg;
  }
  if (key.includes("network") || key.includes("switch") || key.includes("cabling")) {
    return networkRackImg;
  }
  if (key.includes("support") || key.includes("maint")) {
    return itSupportImg;
  }

  return SERVICE_CATEGORY_IMAGES[key] || networkRackImg;
}

export function getServicePackageImage(
  service: {
    serviceType?: string | null;
    category?: string | null;
    name?: string | null;
  },
  pkg: {
    tier?: string | null;
    name?: string | null;
  },
  index = 0
): string {
  const svcKey = (
    service.serviceType ||
    service.category ||
    service.name ||
    ""
  ).toLowerCase();
  const pkgKey = `${pkg.tier || ""} ${pkg.name || ""}`.toLowerCase();

  if (svcKey.includes("cctv") || svcKey.includes("security") || svcKey.includes("camera")) {
    const pool = [bulletDomeCctvImg, ptzCctvImg, cctvSecurityImg];
    if (pkgKey.includes("enterprise") || pkgKey.includes("16")) return ptzCctvImg;
    if (pkgKey.includes("business") || pkgKey.includes("standard") || pkgKey.includes("8"))
      return cctvSecurityImg;
    if (pkgKey.includes("home") || pkgKey.includes("basic") || pkgKey.includes("4"))
      return bulletDomeCctvImg;
    return pool[index % pool.length];
  }

  if (svcKey.includes("solar") || svcKey.includes("energy") || svcKey.includes("power")) {
    const pool = [hybridSolarImg, solarArrayImg, "/mwanga-hero-solar.webp"];
    if (pkgKey.includes("hybrid") || pkgKey.includes("lithium") || pkgKey.includes("5kva"))
      return hybridSolarImg;
    if (pkgKey.includes("premium") || pkgKey.includes("10kwh") || pkgKey.includes("commercial"))
      return solarArrayImg;
    if (pkgKey.includes("backup") || pkgKey.includes("1kva") || pkgKey.includes("basic"))
      return "/mwanga-hero-solar.webp";
    return pool[index % pool.length];
  }

  if (svcKey.includes("internet") || svcKey.includes("fiber") || svcKey.includes("home")) {
    const pool = [fiberOntImg, fiberInternetImg, "/mwanga-hero-networking.webp", cablingImg];
    if (pkgKey.includes("starter") || pkgKey.includes("8 mbps")) return fiberOntImg;
    if (pkgKey.includes("family") || pkgKey.includes("15 mbps")) return fiberInternetImg;
    if (pkgKey.includes("business") || pkgKey.includes("30 mbps")) return "/mwanga-hero-networking.webp";
    if (pkgKey.includes("pro") || pkgKey.includes("50 mbps")) return cablingImg;
    return pool[index % pool.length];
  }

  if (svcKey.includes("network") || svcKey.includes("switch") || svcKey.includes("cabling")) {
    const pool = [networkRackImg, merakiFirewallImg, cablingImg];
    if (pkgKey.includes("office") || pkgKey.includes("sme") || pkgKey.includes("build"))
      return merakiFirewallImg;
    if (pkgKey.includes("cabling") || pkgKey.includes("rack")) return cablingImg;
    return pool[index % pool.length];
  }

  if (svcKey.includes("support") || svcKey.includes("maint")) {
    const pool = [itSupportImg, networkRackImg];
    return pool[index % pool.length];
  }

  return getServiceImage(service);
}
