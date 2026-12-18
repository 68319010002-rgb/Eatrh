import { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = (product, size, color = '') => {
    setItems((prev) => {
      const index = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size && (item.color || '') === color
      );
      if (index === -1) {
        return [
          ...prev,
          {
            id: `${product.id}-${size}-${color}-${Date.now()}`,
            product,
            size,
            color,
            quantity: 1,
            selected: true,
          },
        ];
      }
      const next = [...prev];
      next[index] = {
        ...next[index],
        quantity: next[index].quantity + 1,
        selected: true,
      };
      return next;
    });
  };

  const changeQuantity = (id, delta) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const quantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity };
      })
    );
  };

  const toggleSelectItem = (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: item.selected === false } : item))
    );
  };

  const allSelected = useMemo(
    () => items.length > 0 && items.every((item) => item.selected !== false),
    [items]
  );

  const toggleSelectAll = () => {
    const nextValue = !allSelected;
    setItems((prev) => prev.map((item) => ({ ...item, selected: nextValue })));
  };

  const updateItemOptions = (id, newSize, newColor, newImage) => {
    setItems((prev) => {
      const current = prev.find((item) => item.id === id);
      if (!current) return prev;

      const updatedProduct = newImage ? { ...current.product, image: newImage } : current.product;
      const duplicate = prev.find(
        (item) =>
          item.id !== id &&
          item.product.id === current.product.id &&
          item.size === newSize &&
          (item.color || '') === (newColor || '')
      );

      if (duplicate) {
        return prev
          .filter((item) => item.id !== id)
          .map((item) =>
            item.id === duplicate.id
              ? { ...item, quantity: item.quantity + current.quantity, selected: true }
              : item
          );
      }

      return prev.map((item) =>
        item.id === id
          ? {
              ...item,
              product: updatedProduct,
              size: newSize,
              color: newColor,
            }
          : item
      );
    });
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const removeItemsByIds = (ids = []) => {
    const idSet = new Set(ids);
    setItems((prev) => prev.filter((item) => !idSet.has(item.id)));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  const selectedItems = useMemo(
    () => items.filter((item) => item.selected !== false),
    [items]
  );
  const selectedTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [selectedItems]
  );
  const selectedCount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems]
  );

  const value = useMemo(
    () => ({
      items,
      selectedItems,
      selectedTotal,
      selectedCount,
      allSelected,
      addItem,
      changeQuantity,
      toggleSelectItem,
      toggleSelectAll,
      updateItemOptions,
      removeItem,
      removeItemsByIds,
      clearCart,
      total,
      count,
    }),
    [items, selectedItems, selectedTotal, selectedCount, allSelected, total, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
