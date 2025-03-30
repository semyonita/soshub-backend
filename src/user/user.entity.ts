import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Generated,
  OneToOne,
} from 'typeorm';
import { SessionEntity } from './session.entity';

@Entity({ name: 'users' })
export class User {
  @PrimaryColumn({ name: 'id', type: 'uuid' })
  @Generated('uuid')
  id: string;

  @Column({ name: 'telegram_id', type: 'bigint' })
  telegramId?: bigint;

  @Column({
    name: 'username',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  username: string;

  @Column({ name: 'first_name', type: 'varchar', length: 255, nullable: true })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 255, nullable: true })
  lastName: string;

  @Column({ name: 'photo_url', type: 'varchar', length: 2048, nullable: true })
  photoUrl?: string;

  @Column({
    name: 'language_code',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  languageCode?: string;

  @Column({ name: 'is_premium', type: 'boolean', default: false })
  isPremium?: boolean;

  @OneToOne(() => SessionEntity, (session) => session.user)
  session: SessionEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt?: Date;
}
