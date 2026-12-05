import { useState } from 'react';
import { Dialog, Button, Input, Select, Checkbox } from '@/components/ui';
import { X, ShoppingCart, Plus, Trash2 } from 'lucide-react';
import {
  formatAmount,
  getApiErrorMessage,
  toDateString,
  useCategoriesQuery,
  useCreateShoppingListMutation,
  useShoppingListsQuery,
  type ShoppingList,
} from '@indenance/core';

interface NewShoppingListModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: ShoppingList | null;
}

interface ItemDraft {
  name: string;
  quantity: string;
  price: string;
  categoryId: string;
}

const emptyItem: ItemDraft = { name: '', quantity: '1', price: '', categoryId: '' };

function copyName(list: ShoppingList): string {
  return `copia de ${list.name} ${toDateString(new Date())}`;
}

function toDraft(item: ShoppingList['items'][number]): ItemDraft {
  return {
    name: item.name,
    quantity: String(item.quantity),
    price: item.price === null ? '' : String(item.price),
    categoryId: item.categoryId ?? '',
  };
}

export function NewShoppingListModal({
  open,
  onOpenChange,
  template,
}: NewShoppingListModalProps) {
  const { data: favorites = [] } = useShoppingListsQuery(undefined, {
    enabled: open,
  });
  const { data: categories = [] } = useCategoriesQuery({ enabled: open });
  const createList = useCreateShoppingListMutation();
  const source = template ?? null;

  const [name, setName] = useState(() => (source ? copyName(source) : ''));
  const [favorite, setFavorite] = useState(() => source?.favorite ?? false);
  const [items, setItems] = useState<ItemDraft[]>(() =>
    source?.items.length ? source.items.map(toDraft) : [emptyItem],
  );
  const [selectedFavorite, setSelectedFavorite] = useState(() => source?.id ?? '');

  const applyFavorite = (id: string) => {
    setSelectedFavorite(id);
    const list = favorites.find((entry) => entry.id === id);
    if (!list) return;
    setName(copyName(list));
    setFavorite(list.favorite);
    setItems(list.items.length ? list.items.map(toDraft) : [emptyItem]);
  };

  const close = () => {
    setName('');
    setFavorite(false);
    setItems([emptyItem]);
    setSelectedFavorite('');
    onOpenChange(false);
  };

  const updateItem = (index: number, patch: Partial<ItemDraft>) => {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const submit = async () => {
    if (!name.trim()) return;
    try {
      await createList.mutateAsync({
        name: name.trim(),
        favorite,
        items: items
          .filter((item) => item.name.trim())
          .map((item) => ({
            name: item.name.trim(),
            quantity: Number(item.quantity) || 1,
            ...(item.price ? { price: Number(item.price) } : {}),
            ...(item.categoryId ? { categoryId: item.categoryId } : {}),
          })),
      });
      close();
    } catch (err: unknown) {
      alert(getApiErrorMessage(err, 'Error al crear la lista'));
    }
  };

  const estimated = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0,
  );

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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-100 dark:bg-accent-900/30">
                <ShoppingCart className="h-5 w-5 text-accent-600" />
              </div>
              <div>
                <Dialog.Title>Nueva lista de compra</Dialog.Title>
                <Dialog.Description>
                  Crea una lista desde cero o desde una favorita
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-surface-raised hover:text-text transition-colors">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="mt-6 space-y-4">
            {favorites.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">
                  Partir de una lista favorita
                </label>
                <Select value={selectedFavorite} onValueChange={applyFavorite}>
                  <Select.Trigger className="w-full">
                    <Select.Value placeholder="Ninguna" />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner>
                      <Select.Popup>
                        <Select.Item value="">Ninguna</Select.Item>
                        {favorites
                          .filter((list) => list.favorite)
                          .map((list) => (
                            <Select.Item key={list.id} value={list.id}>
                              {list.name}
                            </Select.Item>
                          ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text mb-1.5">
                Nombre de la lista
              </label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej. Compra semanal"
              />
            </div>

            <Checkbox checked={favorite} onCheckedChange={(value) => setFavorite(value === true)}>
              Guardar como favorita
            </Checkbox>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-text">Artículos</label>
                <button
                  type="button"
                  onClick={() => setItems((current) => [...current, emptyItem])}
                  className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <Plus className="h-3 w-3" />
                  Agregar
                </button>
              </div>
              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-[1fr_3rem_4rem] gap-2">
                    <Input
                      value={item.name}
                      onChange={(event) => updateItem(index, { name: event.target.value })}
                      placeholder="Artículo"
                    />
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) => updateItem(index, { quantity: event.target.value })}
                      placeholder="Cant."
                    />
                    <Input
                      type="number"
                      min={0}
                      value={item.price}
                      onChange={(event) => updateItem(index, { price: event.target.value })}
                      placeholder="$"
                    />
                    <div className="col-span-3 flex items-center gap-2">
                      <Select
                        value={item.categoryId}
                        onValueChange={(value) => updateItem(index, { categoryId: value })}
                      >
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
                      <button
                        type="button"
                        onClick={() =>
                          setItems((current) => current.filter((_, i) => i !== index))
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-danger-50 hover:text-danger-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-right text-xs text-text-muted">
                Estimado: ${formatAmount(estimated)}
              </p>
            </div>

            <Button
              type="button"
              className="w-full"
              size="lg"
              loading={createList.isPending}
              disabled={!name.trim()}
              onClick={submit}
            >
              Crear lista
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog>
  );
}

export default NewShoppingListModal;
