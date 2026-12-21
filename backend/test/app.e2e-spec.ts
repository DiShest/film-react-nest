import {
  BadRequestException,
  INestApplication,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { FilmDto, SessionDto } from '../src/films/dto/films.dto';
import { FilmsController } from '../src/films/films.controller';
import { FilmsService } from '../src/films/films.service';
import { OrderDto } from '../src/order/dto/order.dto';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';
import { FilmsRepository } from '../src/repository/films.repository';

describe('API (HTTP без подключения к БД)', () => {
  let app: INestApplication;

  const repository: jest.Mocked<FilmsRepository> = {
    getFilms: jest.fn(),
    getSchedule: jest.fn(),
    reserve: jest.fn(),
  };

  const film: FilmDto = {
    id: 'film-1',
    rating: 8,
    director: 'Режиссёр',
    tags: ['драма'],
    image: '/afisha/bg1s.jpg',
    cover: '/afisha/bg1c.jpg',
    title: 'Фильм',
    about: 'О фильме',
    description: 'Описание',
  };

  const session: SessionDto = {
    id: 'session-1',
    daytime: '2024-06-28T10:00:53+03:00',
    hall: 1,
    rows: 5,
    seats: 10,
    price: 350,
    taken: [],
  };

  const order: OrderDto = {
    email: 'hello@example.com',
    phone: '+7 999 123-45-67',
    tickets: [{ film: film.id, session: session.id, row: 1, seat: 3 }],
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        FilmsService,
        OrderService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    await app.init();
  });

  beforeEach(() => {
    jest.resetAllMocks();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /films возвращает фильмы с их количеством', async () => {
    repository.getFilms.mockResolvedValue([film]);

    await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200)
      .expect({ total: 1, items: [film] });
  });

  it('GET /films/:id/schedule возвращает расписание указанного фильма', async () => {
    repository.getSchedule.mockResolvedValue([session]);

    await request(app.getHttpServer())
      .get('/api/afisha/films/film-1/schedule')
      .expect(200)
      .expect({ total: 1, items: [session] });

    expect(repository.getSchedule).toHaveBeenCalledWith(film.id);
  });

  it('GET /films/:id/schedule возвращает 404 для неизвестного фильма', async () => {
    repository.getSchedule.mockRejectedValue(
      new NotFoundException({ error: 'Фильм не найден' }),
    );

    await request(app.getHttpServer())
      .get('/api/afisha/films/missing-film/schedule')
      .expect(404)
      .expect({ error: 'Фильм не найден' });
  });

  it('POST /order возвращает 200 и оформленный билет', async () => {
    repository.reserve.mockResolvedValue([session]);

    const response = await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(200);

    expect(response.body).toEqual({
      total: 1,
      items: [
        {
          id: expect.any(String),
          ...order.tickets[0],
          daytime: session.daytime,
          price: session.price,
        },
      ],
    });
    expect(repository.reserve).toHaveBeenCalledWith(order.tickets);
  });

  it('POST /order отклоняет пустой заказ без обращения к репозиторию', async () => {
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ ...order, tickets: [] })
      .expect(400)
      .expect({ error: 'Некорректные данные заказа' });

    expect(repository.reserve).not.toHaveBeenCalled();
  });

  it('POST /order возвращает ошибку, если место уже занято', async () => {
    repository.reserve.mockRejectedValue(
      new BadRequestException({ error: 'Место уже занято' }),
    );

    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(400)
      .expect({ error: 'Место уже занято' });
  });
});
