import { useState } from 'react';
import { Dialog, Button, Input, Select } from '@/components/ui';
import { X, Heart } from 'lucide-react';
import {
  getApiErrorMessage,
  useCategoriesQuery,
  useCreateWishlistItemMutation,
} from '@indenance/core';

interface NewWishlistItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewWishlistItemModal({ open, onOpenChange }: NewWishlistItemModalProps) {
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createItem = useCreateWishlistItemMutation();

  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const close = () => {
    setName('');
    setUrl('');
    setPrice('');
    setCategoryId('');
    onOpenChange(false);
  };

  const submit = async () => {
    if (!name.trim()) return;
    try {
      await createItem.mutateAsync({
        name: name.trim(),
        ...(url.trim() ? { url: url.trim() } : {}),
        ...(price ? { price: Number(price) } : {}),
        ...(categoryId ? { categoryId } : {}),
      });
      close();
    } catch (err: unknown) {
      alert(getApiErrorMessage(err, 'Error al agregar a la wishlist'));
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
        else onOpenChange(true);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-100 dark:bg-pink-900/30">
                <Heart className="h-5 w-5 text-pink-600" />
              </div>
              <div>
                <Dialog.Title>Agregar a wishlist</Dialog.Title>
                <Dialog.Description>Guarda algo que quieras comprar</Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-surface-raised hover:text-text transition-colors">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Nombre</label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej. Auriculares"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">
                Link donde comprarlo
              </label>
              <Input
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Precio</label>
              <Input
                type="number"
                min={1}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Categoría</label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <Select.Trigger className="w-full">
                  <Select.Value placeholder="Sin categoría" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Popup>
                      <Select.Item value="">Sin categoría</Select.Item>
                      {categories.map((category) => (
                        <Select.Item key={category.id} value={category.id}>
                          {category.name}
                        </Select.Item>
                      ))}
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select>
            </div>

            <Button
              type="button"
              className="w-full"
              loading={createItem.isPending}
              disabled={!name.trim()}
              onClick={submit}
            >
              Agregar
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog>
  );
}

export default NewWishlistItemModal;
