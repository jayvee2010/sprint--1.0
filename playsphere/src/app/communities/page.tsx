import CommunitiesClient from "./communities-client";

export const metadata = {
  title: "PlaySphere Communities — Social Forum & Game Matchmaking",
  description: "Connect with players, join clubs, find matches, and discuss sports topics on PlaySphere.",
};

export default function CommunitiesPage() {
  return <CommunitiesClient />;
}
