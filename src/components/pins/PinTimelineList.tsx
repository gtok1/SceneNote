import { View } from "react-native";
import type { RefObject } from "react";

import { FlashList, type FlashListProps, type FlashListRef } from "@shopify/flash-list";
import { useAtom } from "jotai";

import { revealedSpoilerPinIdsAtom } from "@/atoms/spoilerAtom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import type { TimelinePin } from "@/types/pins";
import { PinTimelineItem } from "./PinTimelineItem";

export interface PinTimelinePosition extends Pick<FlashListProps<TimelinePin>, "onLoad" | "onLayout" | "onContentSizeChange" | "onScroll" | "onScrollBeginDrag" | "onCommitLayoutEffect"> {
  listRef: RefObject<FlashListRef<TimelinePin> | null>;
  itemNativeID: (id: string) => string;
  itemRef: (id: string, node: View | null) => void;
}

interface PinTimelineListProps {
  pins: TimelinePin[];
  isLoading?: boolean;
  hasError?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  onPinPress: (pin: TimelinePin) => void;
  position?: PinTimelinePosition;
}

export function PinTimelineList({
  pins,
  isLoading = false,
  hasError = false,
  emptyTitle = "아직 핀이 없어요",
  emptyDescription = "첫 장면 기록을 남겨보세요.",
  onRetry,
  onPinPress,
  position
}: PinTimelineListProps) {
  const [revealedSpoilers, setRevealedSpoilers] = useAtom(revealedSpoilerPinIdsAtom);
  const { listRef, itemNativeID, itemRef, ...positionEvents } = position ?? {};

  if (isLoading && !pins.length) return <LoadingSkeleton variant="pin-item" count={4} />;
  if (hasError && !pins.length) return onRetry ? <ErrorState onRetry={onRetry} /> : <ErrorState />;

  return (
    <FlashList
      ref={listRef ?? null}
      {...positionEvents}
      {...(position ? { scrollEventThrottle: 16 } : {})}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={hasError && onRetry ? <ErrorState message="저장된 핀을 표시합니다. 다시 불러와 주세요." onRetry={onRetry} /> : null}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      ListEmptyComponent={<EmptyState title={emptyTitle} description={emptyDescription} />}
      data={pins}
      drawDistance={384}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <PinTimelineItem
          {...(itemNativeID && itemRef ? { nativeID: itemNativeID(item.id), itemRef: (node: View | null) => itemRef(item.id, node) } : {})}
          isSpoilerRevealed={revealedSpoilers.has(item.id)}
          onPress={() => onPinPress(item)}
          onRevealSpoiler={() =>
            setRevealedSpoilers((previous) => new Set([...previous, item.id]))
          }
          pin={item}
        />
      )}
    />
  );
}
