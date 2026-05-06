import { MinHeap } from '@/utils/minHeap';

const priorityOrder = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const getTimestamp = (value) => new Date(value).getTime();

const comparePriority = (left, right) => {
  const leftPriority = priorityOrder[left.type] || 0;
  const rightPriority = priorityOrder[right.type] || 0;

  if (leftPriority !== rightPriority) {
    return leftPriority - rightPriority;
  }

  const timeDifference = getTimestamp(left.createdAt) - getTimestamp(right.createdAt);

  if (timeDifference !== 0) {
    return timeDifference;
  }

  return String(left.id).localeCompare(String(right.id));
};

export const buildPriorityInbox = (notifications, limit = 10) => {
  const heap = new MinHeap(comparePriority);

  notifications.forEach((notification) => {
    const item = {
      ...notification,
      priorityRank: priorityOrder[notification.type] || 0,
    };

    if (heap.size() < limit) {
      heap.push(item);
      return;
    }

    if (comparePriority(item, heap.peek()) > 0) {
      heap.pop();
      heap.push(item);
    }
  });

  return heap
    .toArray()
    .sort((left, right) => comparePriority(right, left))
    .map((notification, index) => ({
      ...notification,
      priorityLabel: index + 1,
    }));
};
