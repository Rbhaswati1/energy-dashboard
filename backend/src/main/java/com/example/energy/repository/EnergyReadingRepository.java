package com.example.energy.repository;

import com.example.energy.model.EnergyReading;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface EnergyReadingRepository extends JpaRepository<EnergyReading, Long> {

    @Query("select coalesce(sum(r.consumptionKwh), 0) from EnergyReading r " +
           "where r.readingTime >= :from and r.readingTime < :to")
    double sumBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("select max(r.readingTime) from EnergyReading r")
    LocalDateTime findLatestReadingTime();

    @Query("select coalesce(sum(r.consumptionKwh), 0) from EnergyReading r where r.readingTime = :time")
    double sumAt(@Param("time") LocalDateTime time);

    /** Rows: [date, kWh] */
    @Query("select cast(r.readingTime as date), sum(r.consumptionKwh) from EnergyReading r " +
           "where r.readingTime >= :from and r.readingTime < :to " +
           "group by cast(r.readingTime as date) order by cast(r.readingTime as date)")
    List<Object[]> dailyTotals(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /** Rows: [hour, kWh] */
    @Query("select extract(hour from r.readingTime), sum(r.consumptionKwh) from EnergyReading r " +
           "where r.readingTime >= :from and r.readingTime < :to " +
           "group by extract(hour from r.readingTime) order by extract(hour from r.readingTime)")
    List<Object[]> hourlyTotals(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /** Rows: [DeviceType, kWh] */
    @Query("select d.type, sum(r.consumptionKwh) from EnergyReading r join r.device d " +
           "where r.readingTime >= :from and r.readingTime < :to " +
           "group by d.type order by sum(r.consumptionKwh) desc")
    List<Object[]> totalsByType(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /** Rows: [device name, kWh] */
    @Query("select d.name, sum(r.consumptionKwh) from EnergyReading r join r.device d " +
           "where r.readingTime >= :from and r.readingTime < :to " +
           "group by d.id, d.name order by sum(r.consumptionKwh) desc")
    List<Object[]> topDevices(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to, Pageable pageable);

    @Query("select r from EnergyReading r join fetch r.device order by r.readingTime desc, r.id desc")
    List<EnergyReading> findRecent(Pageable pageable);

    @Modifying
    @Query("delete from EnergyReading r where r.device.id = :deviceId")
    void deleteByDeviceId(@Param("deviceId") Long deviceId);
}
