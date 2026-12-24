import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntriesEntity } from '../entities/entries.entity';

@Injectable()
export class EntriesRepository {
  constructor(
    @InjectRepository(EntriesEntity)
    private readonly repo: Repository<EntriesEntity>,
  ) {}

  findAll() {
    return this.repo.find();
  }
}
