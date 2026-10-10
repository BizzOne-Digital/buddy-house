import menuData from "@/data/menu.json";
import { StoreClient } from "@/components/store-client";
import type { MenuData } from "@/types/menu";

export default function Home() {
  const menu = menuData as MenuData;
  return <StoreClient menu={menu} />;
}
