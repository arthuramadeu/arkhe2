import { useState, useRef, useEffect } from 'react';
import { X, Upload, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ImageItem {
  id: string;
  file: File;
  preview: string;
}

interface ImageUploaderProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const SortableImageItem = ({ 
  item, 
  index, 
  removeImage 
}: { 
  item: ImageItem; 
  index: number; 
  removeImage: (id: string) => void 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.3 : 1,
  };

  console.log('Rendering item:', item.file.name, 'Preview URL:', item.preview);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative aspect-square rounded-xl overflow-hidden bg-secondary group border-2 transition-colors",
        isDragging ? "border-primary shadow-xl" : "border-transparent hover:border-primary/50"
      )}
    >
      <img
        src={item.preview}
        alt="Imagem do imóvel"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-black text-white text-[10px] break-all z-50 p-1 opacity-70">
        Debug SRC: {String(item.preview).substring(0, 50)}... Type: {typeof item.preview}
      </div>
      {/* Drag handle overlay */}
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="text-white h-8 w-8 mb-2 drop-shadow-md" />
        <span className="text-white text-xs font-medium">Arrastar para reordenar</span>
      </div>

      {/* Botão Remover - Precisa de z-index alto e onPointerDown nativo para prevenir conflito com DndKit */}
      <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="h-8 w-8 shadow-md"
          onPointerDown={(e) => e.stopPropagation()} // Previne drag iniciar
          onClick={(e) => {
            e.stopPropagation();
            removeImage(item.id);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {index === 0 && (
        <span className="absolute bottom-2 left-2 bg-gradient-gold text-primary-foreground text-xs font-semibold px-2.5 py-1 rounded-md shadow-md z-10 pointer-events-none">
          Capa Principal
        </span>
      )}
    </div>
  );
};

const ImageUploader = ({ images, onImagesChange }: ImageUploaderProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Apenas sincronizar quando o pai limpar o formulário (ex: após salvar)
  useEffect(() => {
    if (images.length === 0 && items.length > 0) {
      setItems([]);
    }
  }, [images]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;

    const validFiles = Array.from(files).filter(file => ACCEPTED_TYPES.includes(file.type));
    if (validFiles.length === 0) return;

    const newItems = await Promise.all(
      validFiles.map(file => {
        return new Promise<ImageItem>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            resolve({
              id: Math.random().toString(36).substring(7) + Date.now(),
              file,
              preview: e.target?.result as string
            });
          };
          reader.readAsDataURL(file);
        });
      })
    );

    setItems(prev => {
      const updated = [...prev, ...newItems];
      // Notificar o pai de forma assíncrona para evitar conflitos de re-render
      setTimeout(() => onImagesChange(updated.map(i => i.file)), 0);
      return updated;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeImage = (id: string) => {
    setItems(prev => {
      const updated = prev.filter(i => i.id !== id);
      setTimeout(() => onImagesChange(updated.map(i => i.file)), 0);
      return updated;
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems(prev => {
        const oldIndex = prev.findIndex((i) => i.id === active.id);
        const newIndex = prev.findIndex((i) => i.id === over.id);
        const updated = arrayMove(prev, oldIndex, newIndex);
        setTimeout(() => onImagesChange(updated.map(i => i.file)), 0);
        return updated;
      });
    }
  };

  const activeItem = items.find(i => i.id === activeId);

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 relative overflow-hidden group',
          isDragging
            ? 'border-primary bg-primary/10 shadow-[0_0_30px_rgba(198,167,94,0.2)]'
            : 'border-border hover:border-primary/50 hover:bg-secondary/50'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className={cn(
            "p-4 rounded-full mb-4 transition-colors",
            isDragging ? "bg-primary/20" : "bg-secondary group-hover:bg-primary/10"
          )}>
            <Upload className={cn(
              "h-8 w-8 transition-colors",
              isDragging ? "text-primary" : "text-muted-foreground group-hover:text-primary"
            )} />
          </div>
          <p className="text-foreground font-medium mb-2 text-lg">
            Arraste imagens aqui ou clique para selecionar
          </p>
          <p className="text-sm text-muted-foreground">
            JPG, JPEG, PNG ou WEBP • Sem limite de quantidade
          </p>
        </div>
        
        {/* Glow effect on drag */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent transition-transform duration-1000 -translate-x-full",
          isDragging && "translate-x-full"
        )} />
      </div>

      {/* Preview Grid with Drag & Drop */}
      {items.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SortableContext
              items={items.map(i => i.id)}
              strategy={rectSortingStrategy}
            >
              {items.map((item, index) => (
                <SortableImageItem
                  key={item.id}
                  item={item}
                  index={index}
                  removeImage={removeImage}
                />
              ))}
            </SortableContext>
          </div>

          <DragOverlay>
            {activeItem ? (
              <div className="relative aspect-square rounded-xl overflow-hidden bg-secondary border-2 border-primary shadow-2xl opacity-80 cursor-grabbing">
                <img
                  src={activeItem.preview}
                  alt="Imagem em movimento"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {items.length > 0 && (
        <div className="flex justify-between items-center text-sm text-muted-foreground px-1">
          <p>{items.length} imagem(ns) selecionada(s)</p>
          <p className="italic text-xs">Arraste para definir a principal</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
