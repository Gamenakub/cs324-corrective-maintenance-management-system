import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    async onModuleInit() {
        let connected = false;
        while (!connected) {
            try {
                await this.$connect();
                connected = true;
            } catch (e) {
                console.log('Waiting for DB...');
                await new Promise(res => setTimeout(res, 3000));
            }
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
