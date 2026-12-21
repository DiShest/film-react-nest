import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsResponseDto, ScheduleResponseDto } from './dto/films.dto';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let moduleRef: TestingModule;
  let controller: FilmsController;

  const service: jest.Mocked<Pick<FilmsService, 'findAll' | 'getSchedule'>> = {
    findAll: jest.fn(),
    getSchedule: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();

    controller = moduleRef.get(FilmsController);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  describe('findAll', () => {
    it('возвращает список фильмов из сервиса', async () => {
      const response: FilmsResponseDto = {
        total: 1,
        items: [
          {
            id: 'film-1',
            rating: 8,
            director: 'Режиссёр',
            tags: ['драма'],
            image: '/afisha/bg1s.jpg',
            cover: '/afisha/bg1c.jpg',
            title: 'Фильм',
            about: 'О фильме',
            description: 'Описание',
          },
        ],
      };
      service.findAll.mockResolvedValue(response);

      await expect(controller.findAll()).resolves.toEqual(response);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('возвращает пустой список, если фильмы отсутствуют', async () => {
      const response: FilmsResponseDto = { total: 0, items: [] };
      service.findAll.mockResolvedValue(response);

      await expect(controller.findAll()).resolves.toEqual(response);
    });
  });

  describe('getSchedule', () => {
    it('передаёт идентификатор фильма и возвращает расписание', async () => {
      const response: ScheduleResponseDto = {
        total: 1,
        items: [
          {
            id: 'session-1',
            daytime: '2024-06-28T10:00:53+03:00',
            hall: 1,
            rows: 5,
            seats: 10,
            price: 350,
            taken: ['1:2'],
          },
        ],
      };
      service.getSchedule.mockResolvedValue(response);

      await expect(controller.getSchedule('film-1')).resolves.toEqual(response);
      expect(service.getSchedule).toHaveBeenCalledTimes(1);
      expect(service.getSchedule).toHaveBeenCalledWith('film-1');
    });

    it('возвращает пустое расписание фильма без сеансов', async () => {
      service.getSchedule.mockResolvedValue({ total: 0, items: [] });

      await expect(controller.getSchedule('film-1')).resolves.toEqual({
        total: 0,
        items: [],
      });
    });

    it('передаёт ошибку сервиса для несуществующего фильма', async () => {
      const error = new NotFoundException({ error: 'Фильм не найден' });
      service.getSchedule.mockRejectedValue(error);

      await expect(controller.getSchedule('missing-film')).rejects.toBe(error);
      expect(service.getSchedule).toHaveBeenCalledWith('missing-film');
    });
  });
});
