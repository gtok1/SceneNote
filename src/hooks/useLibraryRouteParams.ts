import { useRoute, type RouteProp } from "@react-navigation/native";

type LibraryRoute = RouteProp<Record<string, Record<string, string | string[] | undefined>>>;

export function useLibraryRouteParams() {
  // Query values in React Navigation are already decoded. Decoding again turns
  // literal title text such as "%25" or "%20" into a different search.
  return useRoute<LibraryRoute>().params ?? {};
}
