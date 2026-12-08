import type { LibraryListItem, LibraryStatusFilter } from "@/types/library";
import type { ContentTypeFilter, RatingFilter } from "@/utils/libraryFilters";
import type { DateSortOrder } from "@/utils/contentSort";

export interface LibraryShareFilters {
  statusFilter: LibraryStatusFilter;
  contentTypeFilter: ContentTypeFilter;
  genreFilter: string;
  ratingFilter: RatingFilter;
  searchQuery: string;
  year: string;
  sortOrder: DateSortOrder;
}

export interface LibraryShareSummary {
  id: string;
  title: string;
  itemCount: number;
  createdAt: string;
}

export interface CreatedLibraryShare extends LibraryShareSummary {
  reused: boolean;
}

export type MyLibraryShare = LibraryShareSummary;

export interface CreateLibraryShareInput {
  title: string;
  filters: LibraryShareFilters;
  libraryItemIds?: string[];
  /** Compatibility for callers creating legacy whole-content shares. */
  contentIds?: string[];
}

export type SharedLibraryItem = LibraryListItem & { review_is_spoiler?: boolean };

export interface LibraryShareDetail extends LibraryShareSummary {
  ownerDisplayName: string;
  filters: LibraryShareFilters;
  items: SharedLibraryItem[];
}
