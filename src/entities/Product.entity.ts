import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Category } from './Category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'category_id', type: 'int' })
  categoryId!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  proteins!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  fats!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  carbohydrates!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  calories!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Связь с категорией (многие к одному)
  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id' })
  category!: Category;
}




