import Redis from "ioredis";


function createRedisConnection(){
    return  new Redis({
    host: 'localhost',
    port: 6379
})
}

export const RedisStorage = createRedisConnection();

export const Publisher = createRedisConnection();

export const Subscriber = createRedisConnection();