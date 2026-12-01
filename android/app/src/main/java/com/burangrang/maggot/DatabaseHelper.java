package com.burangrang.maggot;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.database.sqlite.SQLiteStatement;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

public class DatabaseHelper extends SQLiteOpenHelper {

    private static final String DB_NAME = "rumah_maggot_burangrang.db";
    private static final int DB_VERSION = 1;

    public DatabaseHelper(Context context) {
        super(context, DB_NAME, null, DB_VERSION);
    }

    @Override
    public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        db.setForeignKeyConstraintsEnabled(true);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        createTables(db);
        seedDemoData(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        dropAllTables(db);
        onCreate(db);
    }

    private void dropAllTables(SQLiteDatabase db) {
        db.execSQL("DROP TABLE IF EXISTS kasgot");
        db.execSQL("DROP TABLE IF EXISTS harvests");
        db.execSQL("DROP TABLE IF EXISTS feedings");
        db.execSQL("DROP TABLE IF EXISTS organic_waste");
        db.execSQL("DROP TABLE IF EXISTS cycle_logs");
        db.execSQL("DROP TABLE IF EXISTS cycles");
        db.execSQL("DROP TABLE IF EXISTS containers");
        db.execSQL("DROP TABLE IF EXISTS racks");
        db.execSQL("DROP TABLE IF EXISTS users");
    }

    private void createTables(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE IF NOT EXISTS users (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "username TEXT NOT NULL UNIQUE," +
                "password TEXT NOT NULL," +
                "full_name TEXT NOT NULL," +
                "role TEXT NOT NULL DEFAULT 'pengurus'," +
                "created_at TEXT NOT NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS racks (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "code TEXT NOT NULL UNIQUE," +
                "name TEXT NOT NULL," +
                "description TEXT DEFAULT ''," +
                "created_at TEXT NOT NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS containers (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "rack_id INTEGER NOT NULL," +
                "code TEXT NOT NULL UNIQUE," +
                "name TEXT NOT NULL," +
                "capacity_kg REAL DEFAULT 15," +
                "notes TEXT DEFAULT ''," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (rack_id) REFERENCES racks(id) ON DELETE RESTRICT)");

        db.execSQL("CREATE TABLE IF NOT EXISTS cycles (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "container_id INTEGER NOT NULL," +
                "cycle_code TEXT NOT NULL UNIQUE," +
                "start_date TEXT NOT NULL," +
                "end_date TEXT DEFAULT NULL," +
                "egg_weight_g REAL DEFAULT 0," +
                "stage TEXT NOT NULL DEFAULT 'Penetasan'," +
                "status TEXT NOT NULL DEFAULT 'aktif'," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "updated_at TEXT NOT NULL," +
                "FOREIGN KEY (container_id) REFERENCES containers(id) ON DELETE RESTRICT," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS cycle_logs (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "cycle_id INTEGER NOT NULL," +
                "log_date TEXT NOT NULL," +
                "stage TEXT NOT NULL," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE CASCADE," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS organic_waste (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "date TEXT NOT NULL," +
                "weight_kg REAL NOT NULL," +
                "source TEXT NOT NULL DEFAULT 'Sisa Sayuran'," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS feedings (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "date TEXT NOT NULL," +
                "session TEXT NOT NULL DEFAULT 'Harian'," +
                "total_weight_kg REAL NOT NULL," +
                "active_containers_count INTEGER NOT NULL DEFAULT 0," +
                "feed_type TEXT NOT NULL DEFAULT 'Sampah Organik Terolah'," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS harvests (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "date TEXT NOT NULL," +
                "cycle_id INTEGER NOT NULL," +
                "weight_kg REAL NOT NULL," +
                "harvest_type TEXT NOT NULL DEFAULT 'Parsial'," +
                "quality TEXT NOT NULL DEFAULT 'Maggot Segar'," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE RESTRICT," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");

        db.execSQL("CREATE TABLE IF NOT EXISTS kasgot (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "date TEXT NOT NULL," +
                "cycle_id INTEGER DEFAULT NULL," +
                "weight_kg REAL NOT NULL," +
                "condition TEXT NOT NULL DEFAULT 'Basah'," +
                "notes TEXT DEFAULT ''," +
                "user_id INTEGER," +
                "created_at TEXT NOT NULL," +
                "FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE SET NULL," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL)");
    }

    private String dateOffset(int days) {
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DAY_OF_YEAR, days);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.getTime());
    }

    private String nowTimestamp() {
        return new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Calendar.getInstance().getTime());
    }

    private void seedDemoData(SQLiteDatabase db) {
        String now = nowTimestamp();
        db.execSQL("INSERT INTO users (id, username, password, full_name, role, created_at) VALUES " +
                "(1, 'admin', 'admin123', 'Adi Saepuloh (Admin)', 'admin', ?), " +
                "(2, 'pengurus', 'maggot123', 'Pengurus Lapangan', 'pengurus', ?)", new Object[]{now, now});

        db.execSQL("INSERT INTO racks (id, code, name, description, created_at) VALUES " +
                "(1, 'RAK-A', 'Rak A (Utama)', 'Rak budidaya sisi timur (3 wadah)', ?), " +
                "(2, 'RAK-B', 'Rak B (Pembesaran)', 'Rak budidaya sisi barat (3 wadah)', ?)", new Object[]{now, now});

        db.execSQL("INSERT INTO containers (id, rack_id, code, name, capacity_kg, notes, created_at) VALUES " +
                "(1, 1, 'W-A1', 'Wadah A1', 15, 'Biopond kayu 100x80 cm', ?), " +
                "(2, 1, 'W-A2', 'Wadah A2', 15, 'Biopond kayu 100x80 cm', ?), " +
                "(3, 1, 'W-A3', 'Wadah A3', 15, 'Biopond kayu 100x80 cm', ?), " +
                "(4, 2, 'W-B1', 'Wadah B1', 20, 'Biopond plastik besar', ?), " +
                "(5, 2, 'W-B2', 'Wadah B2', 20, 'Biopond plastik besar', ?), " +
                "(6, 2, 'W-B3', 'Wadah B3', 20, 'Biopond plastik besar', ?)", new Object[]{now, now, now, now, now, now});

        db.execSQL("INSERT INTO cycles (id, container_id, cycle_code, start_date, end_date, egg_weight_g, stage, status, notes, user_id, created_at, updated_at) VALUES " +
                "(1, 1, 'SIK-A1-01', ?, ?, 15, 'Selesai', 'selesai', 'Siklus selesai panen total', 1, ?, ?)," +
                "(2, 2, 'SIK-A2-01', ?, NULL, 15, 'Panen Parsial', 'aktif', 'Sudah panen tahap 1, lanjut pembesaran', 1, ?, ?)," +
                "(3, 3, 'SIK-A3-01', ?, NULL, 12, 'Siap Panen', 'aktif', 'Larva besar merata siap panen', 2, ?, ?)," +
                "(4, 4, 'SIK-B1-01', ?, NULL, 20, 'Pembesaran', 'aktif', 'Nafsu makan tinggi', 2, ?, ?)," +
                "(5, 5, 'SIK-B2-01', ?, NULL, 18, 'Penetasan', 'aktif', 'Baby larva baru tebar', 1, ?, ?)",
                new Object[]{
                        dateOffset(-18), dateOffset(-2), now, now,
                        dateOffset(-15), now, now,
                        dateOffset(-14), now, now,
                        dateOffset(-8), now, now,
                        dateOffset(-3), now, now
                });

        db.execSQL("INSERT INTO cycle_logs (cycle_id, log_date, stage, notes, user_id, created_at) VALUES " +
                "(1, ?, 'Penetasan', 'Tebar bibit 15g', 1, ?)," +
                "(1, ?, 'Selesai', 'Panen total selesai', 1, ?)," +
                "(2, ?, 'Penetasan', 'Mulai siklus wadah A2', 1, ?)," +
                "(2, ?, 'Panen Parsial', 'Panen tahap 1 sebanyak 3.2 kg', 2, ?)," +
                "(3, ?, 'Penetasan', 'Mulai siklus wadah A3', 2, ?)," +
                "(3, ?, 'Siap Panen', 'Umur 14 hari siap panen', 2, ?)",
                new Object[]{
                        dateOffset(-18), now,
                        dateOffset(-2), now,
                        dateOffset(-15), now,
                        dateOffset(-1), now,
                        dateOffset(-14), now,
                        dateOffset(0), now
                });

        db.execSQL("INSERT INTO organic_waste (date, weight_kg, source, notes, user_id, created_at) VALUES " +
                "(?, 38.5, 'Sisa Sayuran Pasar', 'Kiriman pasar pagi', 1, ?)," +
                "(?, 32.0, 'Sisa Makanan', 'Katering sekitar Burangrang', 2, ?)," +
                "(?, 41.0, 'Buah Busuk', 'Toko buah', 2, ?)," +
                "(?, 35.0, 'Sisa Sayuran Pasar', 'Pasar pagi', 1, ?)," +
                "(?, 44.5, 'Sisa Makanan', 'Rumah tangga RW 04', 2, ?)," +
                "(?, 40.0, 'Sisa Sayuran Pasar', 'Sayur & kulit buah', 1, ?)," +
                "(?, 42.0, 'Sisa Sayuran Pasar', 'Penerimaan pagi ini', 1, ?)",
                new Object[]{
                        dateOffset(-6), now, dateOffset(-5), now, dateOffset(-4), now,
                        dateOffset(-3), now, dateOffset(-2), now, dateOffset(-1), now, dateOffset(0), now
                });

        db.execSQL("INSERT INTO feedings (date, session, total_weight_kg, active_containers_count, feed_type, notes, user_id, created_at) VALUES " +
                "(?, 'Harian', 28.0, 4, 'Sampah Organik Terolah', 'Diberikan merata ke 4 wadah aktif', 1, ?)," +
                "(?, 'Harian', 30.5, 4, 'Sampah Organik Terolah', 'Kondisi pakan cukup lembap', 2, ?)," +
                "(?, 'Harian', 31.0, 4, 'Campuran Sayur & Buah', 'Penimbangan sebelum tebar', 2, ?)," +
                "(?, 'Harian', 34.0, 5, 'Sampah Organik Terolah', 'Wadah B2 mulai siklus baru', 1, ?)," +
                "(?, 'Harian', 29.0, 4, 'Sampah Organik Terolah', 'Wadah A1 panen total', 2, ?)," +
                "(?, 'Harian', 32.5, 4, 'Campuran Sayur & Makanan', 'Pemberian sore bersamaan', 1, ?)," +
                "(?, 'Pagi', 18.0, 4, 'Sampah Organik Terolah', 'Pemberian pakan sesi pagi', 1, ?)",
                new Object[]{
                        dateOffset(-6), now, dateOffset(-5), now, dateOffset(-4), now,
                        dateOffset(-3), now, dateOffset(-2), now, dateOffset(-1), now, dateOffset(0), now
                });

        db.execSQL("INSERT INTO harvests (date, cycle_id, weight_kg, harvest_type, quality, notes, user_id, created_at) VALUES " +
                "(?, 1, 4.2, 'Parsial', 'Maggot Segar', 'Panen tahap 1 Wadah A1', 1, ?)," +
                "(?, 1, 5.6, 'Total', 'Maggot Segar', 'Panen akhir & tutup siklus A1', 1, ?)," +
                "(?, 2, 3.2, 'Parsial', 'Maggot Segar', 'Panen tahap 1 Wadah A2', 2, ?)," +
                "(?, 3, 4.5, 'Parsial', 'Prepupae', 'Sebagian dipisah untuk bibit/indukan', 2, ?)",
                new Object[]{
                        dateOffset(-4), now, dateOffset(-2), now, dateOffset(-1), now, dateOffset(0), now
                });

        db.execSQL("INSERT INTO kasgot (date, cycle_id, weight_kg, condition, notes, user_id, created_at) VALUES " +
                "(?, 1, 14.0, 'Ayak/Kering', 'Kasgot hasil panen total Wadah A1', 1, ?)," +
                "(?, 2, 8.5, 'Basah', 'Residu wadah A2 saat pengurangan media', 2, ?)," +
                "(?, NULL, 12.0, 'Siap Kemas', 'Kasgot sudah diayak & siap pakai pupuk', 1, ?)",
                new Object[]{dateOffset(-2), now, dateOffset(-1), now, dateOffset(0), now});
    }

    public String resetDemoDataJson() {
        try {
            SQLiteDatabase db = getWritableDatabase();
            db.beginTransaction();
            try {
                dropAllTables(db);
                createTables(db);
                seedDemoData(db);
                db.setTransactionSuccessful();
            } finally {
                db.endTransaction();
            }
            return new JSONObject().put("ok", true).toString();
        } catch (Exception e) {
            return errorJson(e);
        }
    }

    public String queryJson(String sql, String paramsJson) {
        try {
            JSONArray arr = paramsJson != null && !paramsJson.isEmpty() ? new JSONArray(paramsJson) : new JSONArray();
            String[] args = new String[arr.length()];
            for (int i = 0; i < arr.length(); i++) {
                args[i] = arr.isNull(i) ? null : String.valueOf(arr.get(i));
            }
            SQLiteDatabase db = getReadableDatabase();
            Cursor c = db.rawQuery(sql, args);
            JSONArray rows = new JSONArray();
            try {
                String[] cols = c.getColumnNames();
                while (c.moveToNext()) {
                    JSONObject obj = new JSONObject();
                    for (int i = 0; i < cols.length; i++) {
                        int type = c.getType(i);
                        if (type == Cursor.FIELD_TYPE_NULL) {
                            obj.put(cols[i], JSONObject.NULL);
                        } else if (type == Cursor.FIELD_TYPE_INTEGER) {
                            obj.put(cols[i], c.getLong(i));
                        } else if (type == Cursor.FIELD_TYPE_FLOAT) {
                            obj.put(cols[i], c.getDouble(i));
                        } else {
                            obj.put(cols[i], c.getString(i));
                        }
                    }
                    rows.put(obj);
                }
            } finally {
                c.close();
            }
            return new JSONObject().put("rows", rows).toString();
        } catch (Exception e) {
            return errorJson(e);
        }
    }

    public String executeJson(String sql, String paramsJson) {
        try {
            JSONArray arr = paramsJson != null && !paramsJson.isEmpty() ? new JSONArray(paramsJson) : new JSONArray();
            SQLiteDatabase db = getWritableDatabase();
            SQLiteStatement stmt = db.compileStatement(sql);
            try {
                for (int i = 0; i < arr.length(); i++) {
                    int bindIdx = i + 1;
                    if (arr.isNull(i)) {
                        stmt.bindNull(bindIdx);
                    } else {
                        Object val = arr.get(i);
                        if (val instanceof Integer || val instanceof Long) {
                            stmt.bindLong(bindIdx, ((Number) val).longValue());
                        } else if (val instanceof Double || val instanceof Float) {
                            stmt.bindDouble(bindIdx, ((Number) val).doubleValue());
                        } else {
                            stmt.bindString(bindIdx, String.valueOf(val));
                        }
                    }
                }
                String trimmed = sql.trim().toUpperCase(Locale.US);
                long lastId = 0;
                int affected = 0;
                if (trimmed.startsWith("INSERT")) {
                    lastId = stmt.executeInsert();
                    affected = lastId > 0 ? 1 : 0;
                } else {
                    affected = stmt.executeUpdateDelete();
                }
                JSONObject res = new JSONObject();
                res.put("lastInsertId", lastId);
                res.put("affected", affected);
                return res.toString();
            } finally {
                stmt.close();
            }
        } catch (Exception e) {
            return errorJson(e);
        }
    }

    private String errorJson(Exception e) {
        try {
            return new JSONObject().put("error", e.getMessage() != null ? e.getMessage() : e.toString()).toString();
        } catch (Exception ignored) {
            return "{\"error\":\"SQLite error\"}";
        }
    }
}
