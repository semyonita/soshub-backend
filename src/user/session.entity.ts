import {
  Entity,
  Column,
  PrimaryColumn,
  Generated,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'sessions' })
@Index('UI_user_session', ['user.id', 'id'], { unique: true })
export class SessionEntity {
  @PrimaryColumn({ name: 'id', type: 'uuid' })
  @Generated('uuid')
  id: string;

  @Column({
    name: 'ip_address',
    type: 'varchar',
    length: 255,
  })
  ipAddress: string;

  @Column({ name: 'last_login_at', type: 'timestamp', default: () => 'NOW()' })
  lastLoginAt: Date;

  @OneToOne(() => User, (user) => user.session, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
